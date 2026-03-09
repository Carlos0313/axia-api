import * as fs from 'fs';
import csv from 'csv-parser';
import { ContactStage } from './entities/contact.entity';
import { Injectable, ConflictException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { Contact } from './entities/contact.entity';
import { WorkspacesService } from '../workspaces/workspaces.service';

@Injectable()
export class ContactsService {
  constructor(
    @InjectRepository(Contact)
    private readonly contactRepository: Repository<Contact>,
    private readonly workspacesService: WorkspacesService,
  ) {}

  // 1. CREAR
  async create(createContactDto: CreateContactDto, user: any) {
    // 1. VALIDACIÓN DE SEGURIDAD:
    // Antes de crear, verificamos que el workspaceId que enviaron
    // realmente pertenezca a la organización del usuario.
    // Si no pertenece, esta línea lanzará un error automáticamente.
    await this.workspacesService.findOne(createContactDto.workspaceId, user);

    try {
      const newContact = this.contactRepository.create(createContactDto);
      return await this.contactRepository.save(newContact);
    } catch (error) {
      if (error.code === '23505') throw new ConflictException('Este correo ya existe en este Workspace.');
      throw error;
    }
  }

  // 2. LISTAR TODOS
  async findAll() {
    return this.contactRepository.find({
      relations: ['workspace'], // <--- ¡ESTO ES LA CLAVE! Trae los datos del padre
      order: {
        createdAt: 'DESC', // Los más nuevos primero
      },
    });
  }

  // 3. BUSCAR UNO (Faltaba esto)
  async findOne(id: string, user: any) {
    const contact = await this.contactRepository.findOne({
      where: { id, workspace: { organizationId: user.orgId } }, // Candado de lectura
      relations: ['workspace']
    });
    if (!contact) throw new NotFoundException('Contacto no encontrado o acceso denegado');
    return contact;
  }

  // 4. ACTUALIZAR (Faltaba esto)
  async update(id: string, updateContactDto: UpdateContactDto, user: any) {
    const contact = await this.findOne(id, user); // Reusamos findOne para verificar que existe
    const updated = this.contactRepository.merge(contact, updateContactDto);
    return this.contactRepository.save(updated);
  }

  // 5. ELIMINAR (El error que te salía)
  async remove(id: string) {
    const result = await this.contactRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('Contacto no encontrado para eliminar');
    }
    return { message: 'Contacto eliminado correctamente' };
  }

  async importFromCsv(filePath: string, workspaceId: string): Promise<any> {
    const results: any[] = [];
    
    return new Promise((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(csv()) // Lee el archivo línea por línea
        .on('data', (data) => {
          // data es cada fila de tu Excel/CSV
          results.push({
            name: data.name || data.nombre || 'Sin Nombre',
            email: data.email || data.correo,
            phone: data.phone || data.telefono || null,
            company: data.company || data.empresa || null,
            stage: ContactStage.LEAD, // Entran directo como Leads
            workspace: { id: workspaceId },
          });
        })
        .on('end', async () => {
          try {
            // Guardamos todos de golpe en la base de datos
            const savedContacts = await this.contactRepository.save(results);
            
            // Borramos el archivo temporal de tu servidor para no ocupar espacio
            fs.unlinkSync(filePath); 
            
            resolve({ 
              message: 'Importación exitosa', 
              count: savedContacts.length 
            });
          } catch (error) {
            fs.unlinkSync(filePath); // Si hay error, también borramos el archivo
            reject(error);
          }
        });
    });
  }
}