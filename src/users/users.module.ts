import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm'; // <--- Importar
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity'; // <--- Importar

@Module({
  imports: [TypeOrmModule.forFeature([User])], // <--- Registrar
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService], // <--- IMPORTANTE: Exportamos el servicio para usarlo luego en el Login (AuthModule)
})
export class UsersModule {}