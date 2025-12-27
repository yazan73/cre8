import { IsOptional, IsString } from 'class-validator';

export class CreateOrderDto {
  @IsString()
  productId!: string;

  @IsOptional()
  @IsString()
  prompt?: string;
}
