import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { UpdateWorkspaceDto } from './dto/update-workspace.dto';
import { Organization } from '../organizations/entities/organization.entity';
import { Workspace } from './entities/workspace.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Campaign } from '../campaigns/entities/campaign.entity';
import { User, UserRole } from '../users/entities/user.entity';

@Injectable()
export class WorkspacesService {
  constructor(
    @InjectRepository(Workspace)
    private readonly workspaceRepository: Repository<Workspace>,
    @InjectRepository(Contact)
    private contactRepository: Repository<Contact>,
    @InjectRepository(Campaign)
    private campaignRepository: Repository<Campaign>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
  ) {}
  async create(createWorkspaceDto: CreateWorkspaceDto, user: any) {
    // Aquí guardamos el cliente vinculado a la agencia
    const newWorkspace = this.workspaceRepository.create({
      ...createWorkspaceDto,
      organizationId: user.orgId, 
    });
    return await this.workspaceRepository.save(newWorkspace);
  }

  async findAll(user: any) {
    return this.workspaceRepository.find({
      where: {
        // ¡FILTRO OBLIGATORIO! Solo mostramos los de su agencia
        organizationId: user.orgId 
      },
      relations: ['organization'], // Opcional: si quieres ver los datos de la agencia
    });
  }

  async findAllContacts(workspaceId: string) {
    return this.contactRepository.find({
      where: { workspace: { id: workspaceId } },
      order: { createdAt: 'DESC' }, // Los más recientes primero
    });
  }

  async findOne(id: string, user: any) {
    const workspace = await this.workspaceRepository.findOne({
      where: { 
        id, 
        organizationId: user.orgId // <-- Candado doble: ID correcto Y pertenecer a la agencia
      },
      relations: ['organization']
    });

    if (!workspace) throw new NotFoundException('Workspace no encontrado o no tienes acceso');
    return workspace;
  }

  // Dejamos update/remove pendientes por ahora
  update(id: string, updateWorkspaceDto: UpdateWorkspaceDto) {
    return `This action updates a #${id} workspace`;
  }

  remove(id: string) {
    return `This action removes a #${id} workspace`;
  }

  async getAnalytics(workspaceId: string) {
    // 1. Contar contactos
    const totalContacts = await this.contactRepository.count({
      where: { workspace: { id: workspaceId } }, // O workspaceId según tu relación
    });

    // 2. Contar campañas enviadas (COMPLETED)
    const completedCampaigns = await this.campaignRepository.count({
      where: { 
        workspace: { id: workspaceId }, // O workspaceId
        status: 'COMPLETED' as any // Cast simple por si el enum da guerra
      },
    });

    // 3. Sumar total de correos enviados (sent_count)
    // Usamos query builder para sumar una columna
    const { sum } = await this.campaignRepository
      .createQueryBuilder('campaign')
      .select('SUM(campaign.sent_count)', 'sum')
      .where('campaign.workspace_id = :workspaceId', { workspaceId })
      .getRawOne();

    return {
      totalContacts,
      completedCampaigns,
      totalEmailsSent: Number(sum) || 0, // Si es null, devuelve 0
    };
  }

  async setupFullAgency(dto: { agencyName: string, ownerEmail: string }) {
    // 1. Validar que el usuario no exista
    const userExists = await this.userRepository.findOne({ where: { email: dto.ownerEmail } });
    if (userExists) throw new ConflictException('Este correo ya está registrado');

    // 2. CREAR LA ORGANIZACIÓN (La verdadera Agencia)
    const slug = generateSlug(dto.agencyName);

    const newOrg = this.organizationRepository.create({
      name: dto.agencyName, 
      slug: slug,
    });
    const savedOrg = await this.organizationRepository.save(newOrg);

    // 3. CREAR EL WORKSPACE POR DEFECTO (Para que el cliente tenga donde trabajar al entrar)
    const newWorkspace = this.workspaceRepository.create({
      name: 'Entorno Principal',
      organizationId: savedOrg.id, // Lo atamos a la agencia que acabamos de crear
    });
    const savedWorkspace = await this.workspaceRepository.save(newWorkspace);

    // 4. GENERAR ACCESO PARA EL CLIENTE
    const tempPassword = Math.random().toString(36).slice(-8); 
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    // 5. CREAR AL USUARIO (Dueño)
    const newUser = this.userRepository.create({
      email: dto.ownerEmail,
      passwordHash: hashedPassword,
      role: UserRole.OWNER,
      organization: savedOrg,
    });
    await this.userRepository.save(newUser);

    // 6. DEVOLVEMOS LA INFO A TU TORRE DE CONTROL
    return {
      message: 'Agencia creada con éxito',
      data: {
        organizationId: savedOrg.id,
        workspaceId: savedWorkspace.id,
        agencyName: savedOrg.name,
        ownerEmail: newUser.email,
        temporaryPassword: tempPassword // Listo para que se lo mandes por WhatsApp
      }
    };
  }

  async getAllAgencies() {
    // 1. Buscamos todas las organizaciones de más nuevas a más viejas
    const agencies = await this.organizationRepository.find({
      order: { createdAt: 'DESC' }
    });

    // 2. Por cada agencia, buscamos quién es su dueño
    const result = await Promise.all(agencies.map(async (agency) => {
      const owner = await this.userRepository.findOne({
        where: { 
          organization: { id: agency.id }, 
          role: UserRole.OWNER // Usamos tu enum
        }
      });

      return {
        id: agency.id,
        name: agency.name,
        ownerEmail: owner ? owner.email : 'Sin asignar',
        status: 'ACTIVA', // Por ahora todas están activas
        createdAt: agency.createdAt,
      };
    }));

    return result;
  }

}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Quita caracteres especiales (como los puntos de S.A. de C.V.)
    .replace(/[\s_-]+/g, '-') // Cambia espacios por guiones
    .replace(/^-+|-+$/g, ''); // Quita guiones al principio o al final
}