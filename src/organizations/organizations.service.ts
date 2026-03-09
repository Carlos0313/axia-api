import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { Organization } from './entities/organization.entity';

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectRepository(Organization)
    private readonly orgRepository: Repository<Organization>,
  ) {}

  async create(createOrganizationDto: CreateOrganizationDto) {
    console.log('¡ESTOY EN EL CÓDIGO NUEVO! Datos:', createOrganizationDto); // <--- AGREGA ESTO
    
    try {
      // 1. Prepara el objeto para guardar
      const newOrg = this.orgRepository.create(createOrganizationDto);
      
      // 2. ¡Aquí es donde se guarda en PostgreSQL!
      return await this.orgRepository.save(newOrg);
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException('El slug ya existe, usa otro.');
      }
      throw error;
    }
  }

  findAll() {
    return this.orgRepository.find();
  }

  findOne(id: string) {
    return this.orgRepository.findOneBy({ id });
  }

  update(id: number, updateOrganizationDto: UpdateOrganizationDto) {
    return `This action updates a #${id} organization`;
  }

  remove(id: number) {
    return `This action removes a #${id} organization`;
  }
}