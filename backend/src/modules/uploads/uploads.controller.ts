// Importaciones
import { Controller, Post, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { UploadsService } from './uploads.service';

// Controlador de subida de archivos
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  // Sube un archivo
  @Post()
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads',
      filename: (req, file, cb) => {
        const randomName = Array(32).fill(null).map(() => (Math.round(Math.random() * 16)).toString(16)).join('');
        cb(null, `${randomName}${extname(file.originalname)}`);
      }
    }),
    fileFilter: (req, file, cb) => {
       if (!file.originalname.match(/\.(jpg|jpeg|png|gif|pdf|doc|docx|xls|xlsx|txt)$/)) {
           return cb(new BadRequestException('Only image, pdf, document, excel and text files are allowed!'), false);
       }
       cb(null, true);
    }
  }))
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
      size: file.size
    };
  }
}
