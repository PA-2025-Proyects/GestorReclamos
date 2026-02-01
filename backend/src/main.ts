import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.enableCors(); // Habilitar CORS para la integración con el frontend

  const config = new DocumentBuilder()
    .setTitle('Gestor de Reclamos API')
    .setDescription(
      'Documentación de la API para el sistema de gestión de reclamos',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 3000;

  await app.listen(port);
  console.log(`Aplicación ejecutándose en: ${await app.getUrl()}`);
  console.log(`Swagger disponible en: ${await app.getUrl()}/api`);
}
bootstrap();
