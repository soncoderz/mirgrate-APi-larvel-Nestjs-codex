import { Controller, Get } from '@nestjs/common';

@Controller('v1')
export class AppController {
  @Get('hello2')
  hello2() {
    return { message: 'Hello from API v1 hello2' };
  }
}
