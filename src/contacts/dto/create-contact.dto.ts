import { IsString, IsEmail, IsNotEmpty, IsOptional, IsUUID, IsObject, IsEnum } from 'class-validator';
import { ContactStage } from '../entities/contact.entity';

export class CreateContactDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsEnum(ContactStage)
  @IsOptional()
  stage?: ContactStage;

  @IsUUID()
  workspaceId: string;

  // AGREGAMOS ESTOS DECORADORES POR SEGURIDAD
  @IsOptional()
  @IsObject()
  attributes?: object;
}