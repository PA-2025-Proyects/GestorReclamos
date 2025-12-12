import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { CreateAreaDto } from './dto/create-area.dto';
import { UpdateAreaDto } from './dto/update-area.dto';
import { AreasRepository } from './repositories/areas.repository';

@Injectable()
export class AreasService {
  constructor(private readonly areasRepository: AreasRepository) {}

  async create(createAreaDto: CreateAreaDto) {
    try {
      const existingArea = await this.areasRepository.findOneWithDeleted({
        $or: [
          { code: createAreaDto.code },
          { name: createAreaDto.name }
        ]
      });

      if (existingArea.deletedAt) {
        await this.areasRepository.restore(existingArea._id.toString());
        return this.areasRepository.update(existingArea._id.toString(), createAreaDto);
      } else {
        throw new ConflictException('Area with this name or code already exists');
      }
    } catch (error) {
      if (error instanceof NotFoundException) {
        return this.areasRepository.create(createAreaDto);
      }
      throw error;
    }
  }

  async findAll(query: any = {}) {
    const filter: any = {};
    if (query.search) {
        filter.$or = [
            { name: { $regex: query.search, $options: 'i' } },
            { description: { $regex: query.search, $options: 'i' } }
        ];
    }
    return this.areasRepository.findAll(filter);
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
