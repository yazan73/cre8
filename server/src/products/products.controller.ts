import { Controller, Get } from '@nestjs/common';
import { ProductsService } from './products.service';
import { Unauthorized } from '../common/decorators/unauthorized.decorator';

@Unauthorized()
@Controller('api/products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll() {
    return this.productsService.findAll();
  }
}
