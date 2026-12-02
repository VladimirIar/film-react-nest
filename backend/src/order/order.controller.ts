import { Controller, HttpCode, Post } from '@nestjs/common';

@Controller('order')
export class OrderController {

  @Post()
  @HttpCode(200)
  createOrder() {
    
  }
}
