import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { ClientsRepository } from './repositories/clients.repository';
import { AddProjectDto } from './dto/add-project.dto';
import { Types } from 'mongoose';
import { Project } from './entities/project.entity';

@Injectable()
export class ClientsService {
  constructor(private readonly clientsRepository: ClientsRepository) {}

  async create(createClientDto: CreateClientDto) {
    return this.clientsRepository.create(createClientDto as any);
  }

  async findAll() {
    return this.clientsRepository.findAll();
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

  async addProject(clientId: string, addProjectDto: AddProjectDto) {
    const client = await this.clientsRepository.findById(clientId);
    // Asignar un ID manualmente si es necesario o dejar que Mongoose lo haga si fuera un subdocumento real con schema.
    // Como ProjectSchema es un esquema, Mongoose creará _id.
    client.projects.push(addProjectDto as any); 
    return client.save();
  }

  async removeProject(clientId: string, projectId: string) {
      const client = await this.clientsRepository.findById(clientId);
      const projectIndex = client.projects.findIndex((p: any) => p._id.toString() === projectId);
      
      if (projectIndex === -1) {
          throw new NotFoundException('Project not found');
      }
      
      client.projects.splice(projectIndex, 1);
      return client.save();
  }
}
