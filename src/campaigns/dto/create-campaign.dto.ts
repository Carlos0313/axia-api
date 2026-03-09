import { IsString, IsNotEmpty, IsUUID, IsOptional, IsEnum, IsObject } from 'class-validator';
import { CampaignChannel } from '../entities/campaign.entity';
import { ContactStage } from '../../contacts/entities/contact.entity';

export class CreateCampaignDto {
  @IsString()
  @IsNotEmpty()
  name: string; // Nombre Interno

  @IsString()
  @IsNotEmpty()
  subject: string; // Asunto (¡Nuevo!)

  @IsObject()
  @IsNotEmpty()
  content: object; // El JSON del diseño

  @IsOptional() // Si no envían nada, asumimos que es para TODOS
  @IsEnum(ContactStage)
  targetStage?: ContactStage;

  @IsEnum(CampaignChannel)
  @IsOptional()
  channel?: CampaignChannel;

  @IsUUID()
  workspaceId: string;
}