import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Organization } from '../../organizations/entities/organization.entity';
import { Campaign } from '../../campaigns/entities/campaign.entity';
import { Contact } from '../../contacts/entities/contact.entity';

@Entity('workspaces')
export class Workspace {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text')
  name: string;

  // ESTA ES LA CLAVE: Mapeamos la columna 'organization_id' de SQL
  @Column({ name: 'organization_id' })
  organizationId: string;

  // (Opcional) Relación de TypeORM para hacer joins automáticos en el futuro
  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @Column('jsonb', { name: 'brand_kit', default: {} })
  brandKit: object;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @OneToMany(() => Contact, (contact) => contact.workspace)
  contacts: Contact[];

  @OneToMany(() => Campaign, (campaign) => campaign.workspace)
  campaigns: Campaign[];
}