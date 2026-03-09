import { Module } from '@nestjs/common';
import { CampaignsService } from './campaigns.service';
import { CampaignsController } from './campaigns.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Campaign } from './entities/campaign.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { TrackingController } from './tracking.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Campaign, Contact]) // <--- Agregar Contact aquí
  ],
  controllers: [CampaignsController, TrackingController],
  providers: [CampaignsService],
})
export class CampaignsModule {}