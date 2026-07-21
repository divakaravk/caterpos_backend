import AWS from 'aws-sdk';

AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'ap-south-1',
});

export const s3 = new AWS.S3();
export const S3_BUCKET = process.env.AWS_S3_BUCKET || 'caterpos-receipts';

export function isS3Configured(): boolean {
  const key = process.env.AWS_ACCESS_KEY_ID || '';
  return !!(key && !key.startsWith('xxx'));
}
