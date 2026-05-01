import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ZodValidationPipe } from 'nestjs-zod';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());
  app.enableCors();

  // Register Zod validation pipe globally
  app.useGlobalPipes(new ZodValidationPipe());

  await app.listen(3000, '0.0.0.0');
}
bootstrap();
