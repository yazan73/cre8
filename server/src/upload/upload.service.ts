import { Injectable } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs/promises';
import { v4 as uuid } from 'uuid';

@Injectable()
export class UploadService {
  private uploadDir = path.join(process.cwd(), 'uploads', 'designs');
  // Static product images can live under /uploads/products; serve them via your static file middleware
  readonly productImagesDir = path.join(process.cwd(), 'uploads', 'products');

  async saveDesign(file: Express.Multer.File): Promise<string> {
    await fs.mkdir(this.uploadDir, { recursive: true });
    const ext = path.extname(file.originalname || '') || '.png';
    const filename = `${uuid()}${ext}`;
    const fullPath = path.join(this.uploadDir, filename);
    await fs.writeFile(fullPath, file.buffer);
    // In future, swap this for cloud storage URL
    return `/uploads/designs/${filename}`;
  }
}
