import { Injectable } from '@nestjs/common';

@Injectable()
export class UploadsService {
  getFilePath(filename: string): string {
    return `/uploads/${filename}`;
  }
}
