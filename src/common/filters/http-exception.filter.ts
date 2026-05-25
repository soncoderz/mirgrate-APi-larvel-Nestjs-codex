import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException
        ? exception.getResponse()
        : {
            statusCode: status,
            message: 'Internal server error',
          };

    if (!(exception instanceof HttpException) && process.env.NODE_ENV !== 'production') {
      console.error(exception);
    }

    response.status(status).json(
      typeof exceptionResponse === 'string'
        ? {
            statusCode: status,
            message: exceptionResponse,
          }
        : exceptionResponse,
    );
  }
}
