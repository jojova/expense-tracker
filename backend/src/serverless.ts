import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import serverlessExpress from '@vendia/serverless-express';
import { Callback, Context, Handler } from 'aws-lambda';
import express from 'express';
import { ExpressAdapter } from '@nestjs/platform-express';

let server: Handler;

async function bootstrap(): Promise<Handler> {
  console.log('[Bootstrap] Initializing NestJS app...');
  const expressApp = express();
  const app = await NestFactory.create(
    AppModule,
    new ExpressAdapter(expressApp),
  );
  app.enableCors();

  app.use((req: any, _res: any, next: any) => {
    if (req.body && Buffer.isBuffer(req.body)) {
      try {
        req.body = JSON.parse(req.body.toString('utf8'));
      } catch (err) {
        console.warn('[Body] JSON parse failed, falling back to string:', err);
        req.body = req.body.toString('utf8');
      }
    } else {
    }
    next();
  });

  await app.init();
  console.log('[Bootstrap] NestJS app initialized successfully.');
  return serverlessExpress({ app: expressApp });
}

export const handler: Handler = async (
  event: any,
  context: Context,
  callback: Callback,
) => {
  try {
    server = server ?? (await bootstrap());
    return await server(event, context, callback);
  } catch (err) {
    console.error('[Handler] Unhandled error:', err);
    throw err;
  }
};
