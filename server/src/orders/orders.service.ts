import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { AiService } from '../ai/ai.service';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private uploadService: UploadService,
  ) {}

  async create(userId: string, dto: CreateOrderDto, file?: Express.Multer.File) {
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
    });
    if (!product) throw new NotFoundException('Product not found');

    let imageUrl: string | undefined;
    let source: 'ai' | 'upload';
    let prompt: string | undefined = dto.prompt;

    if (dto.prompt) {
      source = 'ai';
      imageUrl = await this.aiService.generateImage(dto.prompt);
    } else if (file) {
      source = 'upload';
      imageUrl = await this.uploadService.saveDesign(file);
    } else {
      throw new BadRequestException('Provide a prompt or upload a file');
    }

    const design = await this.prisma.design.create({
      data: {
        source,
        prompt,
        imageUrl: imageUrl || '',
        elements: {},
      },
    });

    const order = await this.prisma.order.create({
      data: {
        userId,
        productId: product.id,
        designId: design.id,
        totalAmount: product.basePrice,
      },
      include: {
        design: true,
        product: true,
      },
    });

    return order;
  }

}
