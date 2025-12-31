import { Injectable, InternalServerErrorException } from '@nestjs/common';
import OpenAI from 'openai';

@Injectable()
export class AiService {
  constructor() {}

  private client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  async generateImage(prompt: string): Promise<{ buffer: Buffer; filename: string }> {
    if (!process.env.OPENAI_API_KEY) {
      throw new InternalServerErrorException('OPENAI_API_KEY not configured');
    }

    const result = await this.client.images.generate({
      model: 'gpt-image-1.5',
      prompt,
      size: '1024x1024',
    });

    const b64 = result.data?.[0]?.b64_json;
    if (!b64) throw new InternalServerErrorException('No image returned from OpenAI');
    const buffer = Buffer.from(b64, 'base64');
    return { buffer, filename: `ai-image-${Date.now()}.png` };
  }
}
