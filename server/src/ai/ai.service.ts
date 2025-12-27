import { Injectable } from '@nestjs/common';

@Injectable()
export class AiService {
  async generateImage(prompt: string): Promise<string> {
    // TODO: integrate with actual AI provider (e.g., Stable Diffusion, DALL-E)
    const safePrompt = encodeURIComponent(prompt.slice(0, 80));
    return `https://dummyimage.com/1024x1024/111827/ffffff&text=${safePrompt}`;
  }
}
