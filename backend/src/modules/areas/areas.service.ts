import { Injectable } from '@nestjs/common';
import { CreateAreaDto } from './dto/create-area.dto';
import { UpdateAreaDto } from './dto/update-area.dto';
import { AreasRepository } from './repositories/areas.repository';

@Injectable()
export class AreasService {
  constructor(private readonly areasRepository: AreasRepository) {}

  async create(createAreaDto: CreateAreaDto) {
    return this.areasRepository.create(createAreaDto);
  }

  async findAll() {
    return this.areasRepository.findAll();
  }

  async findAllPublic() {
    return this.areasRepository.findPublicAreas();
  }

  async findOne(id: string) {
    return this.areasRepository.findById(id);
  }

  async update(id: string, updateAreaDto: UpdateAreaDto) {
    return this.areasRepository.update(id, updateAreaDto);
  }

  async remove(id: string) {
    return this.areasRepository.softDelete(id);
  }
}
