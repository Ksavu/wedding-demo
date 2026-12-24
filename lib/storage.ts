import {
  S3Client, CreateMultipartUploadCommand, UploadPartCommand, CompleteMultipartUploadCommand, AbortMultipartUploadCommand,
  ListPartsCommand, GetObjectCommand, PutObjectCommand, HeadObjectCommand, DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { localMode } from './config';
import { sign } from './sign';

export interface Storage {
  start(key: string, mime: string): Promise<string>;
  partUrls(key: string, uploadId: string, count: number): Promise<string[]>;
  finish(key: string, uploadId: string, count: number): Promise<number>; // returns the real size
  abort(key: string, uploadId: string): Promise<void>;
  put(key: string, body: Buffer, mime: string): Promise<void>;
  get(key: string): Promise<Buffer>;
  link(key: string, opts: { seconds: number; mime: string; saveAs?: string }): Promise<string>;
  remove(key: string): Promise<void>;
}

const disposition = (name: string) =>
  `attachment; filename="${name.replace(/[^\w. -]/g, '_')}"; filename*=UTF-8''${encodeURIComponent(name).replace(/['()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase())}`;

class B2Storage implements Storage {
  private bucket: string;
  private c: S3Client;
  constructor() {
    const { B2_ENDPOINT, B2_BUCKET, B2_KEY_ID, B2_APP_KEY } = process.env;
    if (!B2_ENDPOINT || !B2_BUCKET || !B2_KEY_ID || !B2_APP_KEY) throw new Error('A B2_ setting is missing');
    const endpoint = B2_ENDPOINT.startsWith('http') ? B2_ENDPOINT : `https://${B2_ENDPOINT}`;
    this.bucket = B2_BUCKET;
    this.c = new S3Client({
      endpoint,
      region: new URL(endpoint).hostname.split('.')[1] || 'us-east-1',
      forcePathStyle: true,
      credentials: { accessKeyId: B2_KEY_ID, secretAccessKey: B2_APP_KEY },
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    });
  }
  async start(key: string, mime: string) {
    const r = await this.c.send(new CreateMultipartUploadCommand({ Bucket: this.bucket, Key: key, ContentType: mime, ServerSideEncryption: 'AES256' }));
    return r.UploadId!;
  }
  partUrls(key: string, uploadId: string, count: number) {
    return Promise.all(Array.from({ length: count }, (_, i) =>
      getSignedUrl(this.c, new UploadPartCommand({ Bucket: this.bucket, Key: key, UploadId: uploadId, PartNumber: i + 1 }), { expiresIn: 6 * 3600 })));
  }
  async finish(key: string, uploadId: string, count: number) {
    // Part tags are read here, so the browser never has to report them.
    const r = await this.c.send(new ListPartsCommand({ Bucket: this.bucket, Key: key, UploadId: uploadId, MaxParts: 1000 }));
    const parts = (r.Parts ?? []).map((p) => ({ PartNumber: p.PartNumber, ETag: p.ETag }));
    if (parts.length !== count) throw new Error('Some parts are missing');
    await this.c.send(new CompleteMultipartUploadCommand({ Bucket: this.bucket, Key: key, UploadId: uploadId, MultipartUpload: { Parts: parts } }));
    const head = await this.c.send(new HeadObjectCommand({ Bucket: this.bucket, Key: key }));
    return head.ContentLength ?? 0;
  }
  async abort(key: string, uploadId: string) {
    await this.c.send(new AbortMultipartUploadCommand({ Bucket: this.bucket, Key: key, UploadId: uploadId }));
  }
  async put(key: string, body: Buffer, mime: string) {
    await this.c.send(new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: body, ContentType: mime, ServerSideEncryption: 'AES256' }));
  }
  async get(key: string) {
    const r = await this.c.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
    return Buffer.from(await r.Body!.transformToByteArray());
  }
  link(key: string, { seconds, mime, saveAs }: { seconds: number; mime: string; saveAs?: string }) {
    return getSignedUrl(this.c, new GetObjectCommand({
      Bucket: this.bucket, Key: key, ResponseContentType: mime,
      ResponseContentDisposition: saveAs ? disposition(saveAs) : 'inline', ResponseCacheControl: 'private, no-store',
    }), { expiresIn: seconds });
  }
  async remove(key: string) {
    await this.c.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }
}

export const localPath = (key: string) => {
  const root = path.join(process.cwd(), '.data', 'files');
  const full = path.join(root, key);
  if (!full.startsWith(root + path.sep)) throw new Error('Bad path');
  return full;
};

class LocalStorage implements Storage {
  async start() { return randomUUID(); }
  async partUrls(key: string, uploadId: string, count: number) {
    return Array.from({ length: count }, (_, i) => `/api/local?t=${sign({ put: `${uploadId}/${i + 1}` }, 6 * 3600)}`);
  }
  async finish(key: string, uploadId: string, count: number) {
    const out = localPath(key);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, '');
    for (let i = 1; i <= count; i++) fs.appendFileSync(out, fs.readFileSync(localPath(`parts/${uploadId}/${i}`)));
    await this.abort(key, uploadId);
    return fs.statSync(out).size;
  }
  async abort(_key: string, uploadId: string) { fs.rmSync(localPath(`parts/${uploadId}`), { recursive: true, force: true }); }
  async put(key: string, body: Buffer) { const p = localPath(key); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, body); }
  async get(key: string) { return fs.readFileSync(localPath(key)); }
  async link(key: string, { seconds, mime, saveAs }: { seconds: number; mime: string; saveAs?: string }) {
    return `/api/local?t=${sign({ get: key, mime, cd: saveAs ? disposition(saveAs) : 'inline' }, seconds)}`;
  }
  async remove(key: string) { fs.rmSync(localPath(key), { force: true }); }
}

let storage: Storage | undefined;
export const files = (): Storage => (storage ??= localMode ? new LocalStorage() : new B2Storage());

// Every file has up to three extra copies next to the original.
export const copies = (key: string) => ({ thumb: `${key}.thumb.webp`, view: `${key}.view.webp`, save: `${key}.demo.jpg` });
export async function removeAll(row: { key: string; kind: string; status: string; upload_id: string | null }) {
  if (row.status === 'uploading' && row.upload_id) await files().abort(row.key, row.upload_id).catch(() => {});
  const c = copies(row.key);
  await Promise.all([row.key, ...(row.kind === 'photo' ? [c.thumb, c.view, c.save] : [])].map((k) => files().remove(k)));
}
