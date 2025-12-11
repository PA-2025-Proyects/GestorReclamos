import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { ClientsRepository } from './repositories/clients.repository';
import { Types } from 'mongoose';

@Injectable()
export class ClientsService {
  constructor(private readonly clientsRepository: ClientsRepository) {}

  async create(createClientDto: CreateClientDto) {
    return this.clientsRepository.create(createClientDto as any);
  }

  async findAll(query: any = {}) {
    const filter: any = {};

    if (query.search) {
        filter.$or = [
            { name: { $regex: query.search, $options: 'i' } },
            { email: { $regex: query.search, $options: 'i' } },
            { cuit: { $regex: query.search, $options: 'i' } }
        ];
    }

    return this.clientsRepository.findAll(filter);
  }

  async findOne(id: string) {
    return this.clientsRepository.findById(id);
  }

  async update(id: string, updateClientDto: UpdateClientDto) {
    return this.clientsRepository.update(id, updateClientDto);
  }

  async remove(id: string) {
    return this.clientsRepository.softDelete(id);
  }
}
