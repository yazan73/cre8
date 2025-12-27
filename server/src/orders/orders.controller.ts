import {
  Body,
  Controller,
  Post,
  Req,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { extname } from 'path';
import * as multer from 'multer';
import type { Express } from 'express';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersService } from './orders.service';

const allowedExt = /jpeg|jpg|png|webp|svg/;
const fileFilter = (
  _req: any,
  file: Express.Multer.File,
  cb: (error: Error | null, acceptFile: boolean) => void,
) => {
  const extOk = allowedExt.test(extname(file.originalname || '').toLowerCase());
  const mimeOk = allowedExt.test((file.mimetype || '').toLowerCase());
  if (extOk && mimeOk) return cb(null, true);
  return cb(new BadRequestException('Invalid file type'), false);
};

@Controller('api/orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post('create-order')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: multer.memoryStorage(),
      fileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async createOrder(
    @Req() req: any,
    @Body() dto: CreateOrderDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.ordersService.create(req.user.id, dto, file);
  }
}
