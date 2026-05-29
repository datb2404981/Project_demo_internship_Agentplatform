import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { RESPONSE_MESSAGE } from '../decorator/customize';

export interface Response<T> {
  statusCode: number;
  message: string;
  data: T;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
  constructor(private reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    return next.handle().pipe(
      map((res) => {
        // Lấy thông báo từ Custom Decorator @ResponseMessage (nếu có)
        const decoratorMessage = this.reflector.get<string>(
          RESPONSE_MESSAGE,
          context.getHandler(),
        );

        return {
          statusCode: context.switchToHttp().getResponse().statusCode,
          // Ưu tiên 1: Lấy từ Decorator
          // Ưu tiên 2: Lấy từ Object return của Service
          // Mặc định: 'Success'
          message: decoratorMessage || res?.message || 'Success',
          
          // Trích xuất data bên trong nếu có, ngược lại giữ nguyên
          data: res?.data !== undefined ? res.data : (res || null),
        };
      }),
    );
  }
}