import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Campaign, CampaignStatus } from './entities/campaign.entity';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { Resend } from 'resend';
import { Contact } from '../contacts/entities/contact.entity';

@Injectable()
export class CampaignsService {
  private resend: Resend;

  constructor(
    @InjectRepository(Campaign)
    private campaignsRepository: Repository<Campaign>,
    @InjectRepository(Contact)
    private contactsRepository: Repository<Contact>,
  ) {
    this.resend = new Resend(process.env.RESEND_API_KEY);
  }

  create(createCampaignDto: CreateCampaignDto) {
    // TypeORM mapea automáticamente targetStage si viene en el DTO
    const campaign = this.campaignsRepository.create(createCampaignDto);
    return this.campaignsRepository.save(campaign);
  }

  findAll() {
    return this.campaignsRepository.find({
      relations: ['workspace'],
      order: { createdAt: 'DESC' },
    });
  }

  findOne(id: string) {
    return this.campaignsRepository.findOne({ where: { id }, relations: ['workspace'] });
  }

  update(id: string, updateCampaignDto: UpdateCampaignDto) {
    return this.campaignsRepository.update(id, updateCampaignDto);
  }

  remove(id: string) {
    return this.campaignsRepository.delete(id);
  }

  async sendCampaign(id: string) {
    const campaign = await this.findOne(id);
    if (!campaign) throw new NotFoundException('Campaña no encontrada');

    // 1. PREPARAMOS EL FILTRO
    // Por defecto filtramos por workspace
    const whereCondition: any = { 
        workspace: { id: campaign.workspaceId } // O workspaceId directo según tu entidad
    };

    // 2. APLICAMOS SEGMENTACIÓN
    // Si la campaña tiene un targetStage definido, agregamos esa condición
    if (campaign.targetStage) {
        whereCondition.stage = campaign.targetStage;
    }

    // 3. BUSCAMOS CONTACTOS FILTRADOS
    const contacts = await this.contactsRepository.find({
      where: whereCondition,
    });

    if (contacts.length === 0) {
        // Mensaje más descriptivo
        const stageName = campaign.targetStage || 'TODOS';
        return { message: `No hay contactos en la etapa "${stageName}" para enviar.` };
    }

    // 4. CAMBIAMOS ESTADO
    campaign.status = CampaignStatus.SENDING;
    await this.campaignsRepository.save(campaign);

    let sentCount = 0;

    // 5. ENVIAMOS LOS CORREOS
    for (const contact of contacts) {
        try {
            const trackingUrl = `http://localhost:3000/tracking/pixel.png?campaignId=${campaign.id}&contactId=${contact.id}`;

            const htmlWithPixel = `
                ${(campaign.content as any).html}
                <img src="${trackingUrl}" alt="" style="width:1px;height:1px;display:none;" />
            `;

            await this.resend.emails.send({
                from: 'Axia Platform <onboarding@resend.dev>',
                to: contact.email,
                subject: campaign.subject || 'Sin Asunto',
                html: htmlWithPixel
            });

            sentCount++;
            console.log(`[Enviado] ${contact.email}`);
        } catch (error) {
            console.error(`Falló envío a ${contact.email}`, error);
        }
    }

    // 6. FINALIZAMOS
    campaign.status = CampaignStatus.COMPLETED;
    campaign.sentCount = sentCount;
    campaign.sentAt = new Date();
    
    return this.campaignsRepository.save(campaign);
  }
}