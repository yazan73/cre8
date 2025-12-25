import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return await this.prisma.product.findMany({
      select: {
        id: true,
        type: true,
        basePrice: true,
        imageUrl: true,
      },
      orderBy: { type: 'asc' },
    });
  }
}
