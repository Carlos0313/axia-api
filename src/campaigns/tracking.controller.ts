import { Controller, Get, Query, Res } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Response } from 'express';
import { Repository } from 'typeorm';
import { Campaign } from './entities/campaign.entity';
import { Contact } from '../contacts/entities/contact.entity';

@Controller('tracking')
export class TrackingController {
  constructor(
    @InjectRepository(Campaign)
    private campaignRepository: Repository<Campaign>,
    @InjectRepository(Contact)
    private contactRepository: Repository<Contact>,
  ) {}

  @Get('pixel.png')
  async trackOpen(
    @Query('campaignId') campaignId: string,
    @Query('contactId') contactId: string,
    @Res() res: Response,
  ) {
    // 1. Registrar el evento en consola (para que veas que funciona)
    console.log(`ALERTA: El contacto ${contactId} abrió la campaña ${campaignId}`);

    try {
      // 2. Sumar +1 al contador de la campaña
      if (campaignId) {
        await this.campaignRepository.increment({ id: campaignId }, 'openCount', 1);
      }
      // 3. Actualizar la última actividad del contacto
      if (contactId) {
        await this.contactRepository.update(contactId, { lastActivity: new Date() });
      }
    } catch (error) {
      console.error('Error en tracking:', error);
    }

    // 4. Devolver la imagen transparente (1x1 pixel)
    const pixel = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
      'base64',
    );

    res.writeHead(200, {
      'Content-Type': 'image/png',
      'Content-Length': pixel.length,
    });
    res.end(pixel);
  }
}