import { parse, type Font } from 'opentype.js';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

// Letters are drawn as shapes, because servers often have no fonts installed.
let font: Font | undefined;
function getFont() {
  if (!font) {
    const b = fs.readFileSync(path.join(process.cwd(), 'assets', 'font.woff'));
    font = parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer);
  }
  return font;
}
function textPath(text: string, x: number, y: number, size: number) {
  const f = getFont();
  const width = f.getAdvanceWidth(text, size);
  return { width, d: f.getPath(text, x, y, size).toPathData(1) };
}

function demoStamp(w: number, h: number) {
  const size = Math.max(16, Math.round(Math.min(w, h) * 0.05));
  const { width } = textPath('DEMO', 0, 0, size);
  const { d } = textPath('DEMO', w - width - size * 0.8, h - size * 0.8, size);
  return `<path d="${d}" fill="#fff" fill-opacity=".85" stroke="#000" stroke-opacity=".35" stroke-width="${size / 28}"/>`;
}
const svg = (w: number, h: number, inner: string) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${inner}</svg>`);

export async function makeCopies(original: Buffer) {
  const img = sharp(original, { limitInputPixels: 120_000_000, failOn: 'error' }).rotate();
  const { data, info } = await img.jpeg({ quality: 95 }).toBuffer({ resolveWithObject: true });
  const small = async (max: number, quality: number) => {
    const r = await sharp(data).resize(max, max, { fit: 'inside', withoutEnlargement: true }).toBuffer({ resolveWithObject: true });
    return sharp(r.data).composite([{ input: svg(r.info.width, r.info.height, demoStamp(r.info.width, r.info.height)) }]).webp({ quality }).toBuffer();
  };
  const [thumb, view, save] = await Promise.all([
    small(480, 70),
    small(1600, 82),
    sharp(data).composite([{ input: svg(info.width, info.height, demoStamp(info.width, info.height)) }]).jpeg({ quality: 92 }).toBuffer(),
  ]);
  return { thumb, view, save };
}

// Private photos: the viewer's email is written into the picture itself.
// Small copies: the email goes in the top corner.
export async function withCorner(thumb: Buffer, email: string) {
  const { width: w = 480, height: h = 480 } = await sharp(thumb).metadata();
  // The gallery crops to 4:5, so stay inside that part.
  const side = Math.min(w, h * 0.8), tall = Math.min(h, w / 0.8), x = (w - side) / 2 + side * 0.06;
  const size = Math.min(side * 0.075, (side * 0.86) / (textPath(email, 0, 0, 1).width || 1));
  const { d } = textPath(email, x, (h - tall) / 2 + side * 0.06 + size, size);
  return sharp(thumb).composite([{ input: svg(w, h, `<path d="${d}" fill="#fff" fill-opacity=".9" stroke="#000" stroke-opacity=".4" stroke-width="${size / 16}" paint-order="stroke"/>`) }]).webp({ quality: 70 }).toBuffer();
}

export async function withName(original: Buffer, email: string, max: number) {
  const view = await sharp(original).resize(max, max, { fit: 'inside', withoutEnlargement: true }).toBuffer();
  const { width: w = 1200, height: h = 1200 } = await sharp(view).metadata();
  const base = Math.min(w, h);
  let size = base * 0.075;
  const natural = textPath(email, 0, 0, size).width;
  if (natural > w * 0.62) size *= (w * 0.62) / natural;
  const rows = 5;
  let inner = '';
  for (let r = 0; r < rows; r++) {
    const { width } = textPath(email, 0, 0, size);
    const y = (h * (r + 0.6)) / rows;
    const x = r % 2 ? w - width - w * 0.05 : w * 0.05;
    const { d } = textPath(email, x, y, size);
    inner += `<g transform="rotate(-12 ${x + width / 2} ${y})"><path d="${d}" fill="#fff" fill-opacity=".6" stroke="#000" stroke-opacity=".35" stroke-width="${size / 26}"/></g>`;
  }
  return sharp(view).composite([{ input: svg(w, h, inner) }]).webp({ quality: 78 }).toBuffer();
}
