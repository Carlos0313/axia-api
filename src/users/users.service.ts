import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt'; // <--- Importamos bcrypt
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    try {
      // 1. Encriptar contraseña (Hashing)
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(createUserDto.password, salt);

      // 2. Crear usuario con la contraseña encriptada
      const newUser = this.userRepository.create({
        ...createUserDto,
        passwordHash: hash, // Guardamos el hash, no el texto plano
      });

      // 3. Guardar y retornar (quitando el password de la respuesta por seguridad)
      const savedUser = await this.userRepository.save(newUser);
      const { passwordHash, ...result } = savedUser; 
      return result;

    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException('El correo ya está registrado.');
      }
      throw error;
    }
  }

  // Método auxiliar para buscar por email (lo usaremos en el Login)
  async findByEmail(email: string) {
    return this.userRepository.findOne({ where: { email } });
  }

  findAll() {
    return this.userRepository.find();
  }
  
  // ... (findOne, update, remove habituales)
  findOne(id: string) { return this.userRepository.findOneBy({id}); }
  update(id: string, u: UpdateUserDto) { return 'update'; }
  remove(id: string) { return 'remove'; }
}