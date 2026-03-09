import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('organizations') // Nombre exacto de la tabla SQL
export class Organization {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text')
  name: string;

  @Column('text')
  slug: string;

  // AQUÍ ESTÁ LA MAGIA: name='whitelabel_config' conecta con la columna SQL
  @Column('jsonb', { name: 'whitelabel_config', default: {} })
  whitelabelConfig: object; 

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}