import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe, } from '@nestjs/common';
import { AppModule } from './app.module.js';
async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const logger = new Logger('Bootstrap');
    app.setGlobalPrefix('api/v1');
    app.enableCors({
        origin: 'http://localhost:3000',
    });
    app.useGlobalPipes(new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    app.enableShutdownHooks();
    const port = Number(process.env.PORT ?? 4000);
    await app.listen(port, '127.0.0.1');
    logger.log(`Urban Threads API running at http://localhost:${port}/api/v1`);
}
bootstrap();
//# sourceMappingURL=main.js.map