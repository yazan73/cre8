export type ProductType = 't-shirt' | 'hoodie';

export interface BaseDesign {
  id: string;
  source: 'ai' | 'upload';
  prompt?: string;
  imageUrl: string;
  elements: unknown;
}
