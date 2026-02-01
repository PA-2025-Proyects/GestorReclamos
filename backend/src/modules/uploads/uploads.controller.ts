// Importaciones
import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadsService } from './uploads.service';

// Controlador de subida de archivos
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  // Sube un archivo
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  // Procesa el archivo subido
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('File is required');
    }
    return {
      filename: file.filename,
      path: this.uploadsService.getFilePath(file.filename),
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
    };
  }
}
