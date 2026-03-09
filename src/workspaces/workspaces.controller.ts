import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { WorkspacesService } from './workspaces.service';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { UpdateWorkspaceDto } from './dto/update-workspace.dto';
import { AuthGuard } from '@nestjs/passport';

@UseGuards(AuthGuard('jwt'))
@Controller('workspaces')
export class WorkspacesController {
  constructor(private readonly workspacesService: WorkspacesService) {}

  @Post()
  create(@Request() req, @Body() createWorkspaceDto: CreateWorkspaceDto) {
    return this.workspacesService.create(createWorkspaceDto, req.user);
  }

  @Get()
  findAll(@Request() req) {
    return this.workspacesService.findAll(req.user);
  }

  // --- RUTAS ESPECÍFICAS PRIMERO ---
  @Get(':id/analytics')
  getAnalytics(@Param('id') id: string) {
    return this.workspacesService.getAnalytics(id);
  }

  @Get(':id/contacts')
  getContacts(@Param('id') id: string) {
    return this.workspacesService.findAllContacts(id);
  }
  // ---------------------------------

  @Get('agencies')
  async getAllAgencies() {
    return this.workspacesService.getAllAgencies();
  }

  // --- RUTAS GENÉRICAS AL FINAL ---
  @Get(':id')
  findOne(@Request() req, @Param('id') id: string) {
    return this.workspacesService.findOne(id, req.user);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateWorkspaceDto: UpdateWorkspaceDto) {
    return this.workspacesService.update(id, updateWorkspaceDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.workspacesService.remove(id); 
  }

  @Post('setup-agency')
  async setupAgency(@Body() body: { agencyName: string, ownerName: string, ownerEmail: string }) {
    return this.workspacesService.setupFullAgency(body);
  }
}