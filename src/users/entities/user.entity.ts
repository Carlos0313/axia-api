import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Organization } from '../../organizations/entities/organization.entity';

export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN', // El rol "Dios" (Tú)
  OWNER = 'OWNER',             // El Dueño de la Agencia (Tu cliente)
  ADMIN = 'ADMIN',             // El Administrador de la Agencia
  EDITOR = 'EDITOR',
  VIEWER = 'VIEWER',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text', { unique: true })
  email: string;

  // La columna se llama 'password_hash' en SQL, pero aquí la usaremos como 'password' para facilitar
  @Column({ name: 'password_hash' }) 
  passwordHash: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.EDITOR,
  })
  role: UserRole;

  // Esto permite que exista un usuario (Tú) sin estar atado a una organización de cliente.
  @Column({ name: 'organization_id', nullable: true })
  organizationId: string | null; // Tipado para que acepte null

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}