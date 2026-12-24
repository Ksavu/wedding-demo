// Lets your site's address upload straight to Backblaze.
// Run:  npm run storage -- https://your-app.vercel.app
import { S3Client, PutBucketCorsCommand, GetBucketCorsCommand } from '@aws-sdk/client-s3';
const site = process.argv[2];
const { B2_ENDPOINT, B2_BUCKET, B2_KEY_ID, B2_APP_KEY } = process.env;
if (!site || !/^https?:\/\/[^/]+$/.test(site)) { console.error('Add your site address, without a slash at the end. Example: npm run storage -- https://my-demo.vercel.app'); process.exit(1); }
if (!B2_ENDPOINT || !B2_BUCKET || !B2_KEY_ID || !B2_APP_KEY) { console.error('Fill in the four B2_ lines in .env.local first.'); process.exit(1); }
const endpoint = B2_ENDPOINT.startsWith('http') ? B2_ENDPOINT : `https://${B2_ENDPOINT}`;
const c = new S3Client({ endpoint, region: new URL(endpoint).hostname.split('.')[1] || 'us-east-1', forcePathStyle: true, credentials: { accessKeyId: B2_KEY_ID, secretAccessKey: B2_APP_KEY }, requestChecksumCalculation: 'WHEN_REQUIRED', responseChecksumValidation: 'WHEN_REQUIRED' });
await c.send(new PutBucketCorsCommand({ Bucket: B2_BUCKET, CORSConfiguration: { CORSRules: [{ AllowedOrigins: [...new Set([site, 'http://localhost:3000'])], AllowedMethods: ['PUT', 'GET', 'HEAD'], AllowedHeaders: ['*'], MaxAgeSeconds: 3600 }] } }));
console.log('Done. Uploads are allowed from:', (await c.send(new GetBucketCorsCommand({ Bucket: B2_BUCKET }))).CORSRules[0].AllowedOrigins.join(', '));
