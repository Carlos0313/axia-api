import { Controller, Get, Post, UseInterceptors, UploadedFile, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { AuthGuard } from '@nestjs/passport';
import { ContactsService } from './contacts.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';

@UseGuards(AuthGuard('jwt'))
@Controller('contacts')
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  @Post()
  create(@Request() req, @Body() createContactDto: CreateContactDto) {
    return this.contactsService.create(createContactDto, req.user);
  }

  @Get()
  findAll() {
    return this.contactsService.findAll();
  }

  @Get(':id')
  findOne(@Request() req, @Param('id') id: string) { // <--- SIN EL '+'
    return this.contactsService.findOne(id, req.user);
  }

  @Patch(':id')
  update(@Request() req, @Param('id') id: string, @Body() updateContactDto: UpdateContactDto) { // <--- SIN EL '+'
    return this.contactsService.update(id, updateContactDto, req.user);
  }

  @Delete(':id')
  remove(@Param('id') id: string) { // <--- SIN EL '+'
    return this.contactsService.remove(id);
  }

@Post('import')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads',
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, `${uniqueSuffix}-${file.originalname}`);
      }
    })
  }))
  async importContacts(@UploadedFile() file: any, @Body('workspaceId') workspaceId: string) {
    
    // Y se lo pasamos directo al servicio
    return this.contactsService.importFromCsv(file.path, workspaceId);
  }

}
