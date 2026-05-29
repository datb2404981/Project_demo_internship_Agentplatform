import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { TransformInterceptor } from './core/transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Lấy Reflector từ hệ thống DI của NestJS
  const reflector = app.get(Reflector);
  
  // Truyền reflector vào constructor của TransformInterceptor
  app.useGlobalInterceptors(new TransformInterceptor(reflector));
  
  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();
