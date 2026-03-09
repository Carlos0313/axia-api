import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationsModule } from './organizations/organizations.module';
import { Organization } from './organizations/entities/organization.entity';
import { Workspace } from './workspaces/entities/workspace.entity';
import { WorkspacesModule } from './workspaces/workspaces.module';
import { ContactsModule } from './contacts/contacts.module';
import { CampaignsModule } from './campaigns/campaigns.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    // 1. Cargar variables de entorno
    ConfigModule.forRoot(),

    // 2. Conexión a Base de Datos
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DATABASE_HOST || 'localhost', // Docker usa el nombre del servicio, local usa localhost
      port: 5432,
      username: process.env.DATABASE_USER || 'axia_admin',
      password: process.env.DATABASE_PASSWORD || 'axia_password_secure',
      database: process.env.DATABASE_NAME || 'axia_db',
      entities: [Organization, Workspace], // ¡Registramos la entidad aquí!
      autoLoadEntities: true,
      synchronize: false, // OJO: En producción esto va en false. En dev nos ayuda a crear tablas automáticas.
    }),

    OrganizationsModule,

    WorkspacesModule,

    ContactsModule,

    CampaignsModule,

    UsersModule,

    AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}