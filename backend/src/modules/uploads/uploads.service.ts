// Importaciones
import { Injectable } from '@nestjs/common';

// Servicio de subida de archivos
@Injectable()
export class UploadsService {
  // Obtiene ruta del archivo
  getFilePath(filename: string): string {
    return `/uploads/${filename}`;
  }
}
