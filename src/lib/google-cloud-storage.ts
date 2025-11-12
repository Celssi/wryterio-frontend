import { Storage } from '@google-cloud/storage';
import path from 'path';

if (!process.env.LOGS_BUCKET_NAME) {
  throw new Error('LOGS_BUCKET_NAME is not defined in environment variables');
}

// Singleton Google Cloud Storage instance
export const storage = new Storage({
  keyFilename: path.resolve(process.cwd(), 'serviceaccount.json'),
});

export const bucketName = process.env.LOGS_BUCKET_NAME;
export const environment = process.env.NODE_ENV || 'development';

// Helper function to get the bucket
export function getLogsBucket() {
  return storage.bucket(bucketName);
}
