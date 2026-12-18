// src/aws.config.ts
import * as dotenv from 'dotenv';
import AWS from 'aws-sdk';

dotenv.config(); // Load environment variables from .env

AWS.config.update({
  region: process.env.AWS_REGION_VAR,
  accessKeyId: process.env.AWS_ACCESS_KEY_ID_VAR,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY_VAR,
});

export default AWS;
