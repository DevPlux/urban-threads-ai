import { NestFactory } from '@nestjs/core';

import {
  Logger,
  ValidationPipe,
} from '@nestjs/common';

import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const logger = new Logger('Bootstrap');

  // Global API prefix
  app.setGlobalPrefix('api/v1');

  // Frontend connection
  app.enableCors({
    origin: 'http://localhost:3000',
  });

  // Global request validation
  app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
  );

  // Graceful shutdown
  app.enableShutdownHooks();

  // Backend server port
  const port = Number(process.env.PORT ?? 4000);

  await app.listen(port, '127.0.0.1');

  logger.log(
      `Urban Threads API running at http://localhost:${port}/api/v1`,
  );
}

bootstrap();
