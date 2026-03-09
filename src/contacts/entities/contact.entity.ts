import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { Workspace } from '../../workspaces/entities/workspace.entity';

export enum ContactStage {
  LEAD = 'LEAD',
  CONTACTED = 'CONTACTED',
  INTERESTED = 'INTERESTED',
  NEGOTIATION = 'NEGOTIATION',
  CLOSED = 'CLOSED',
  LOST = 'LOST',
}

@Entity('contacts')
@Unique(['email', 'workspaceId']) 
export class Contact {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // EL NUEVO CAMPO
  @Column({ nullable: true })
  name: string;

  @Column('text')
  email: string;

  @Column('text', { nullable: true })
  phone: string;

  @Column('jsonb', { default: {} })
  attributes: object;

  @Column('int', { name: 'lead_score', default: 0 })
  leadScore: number;

  @Column({
    type: 'enum',
    enumName: 'contact_stage_enum',
    enum: ContactStage,
    default: ContactStage.LEAD,
  })
  stage: ContactStage;

  @Column({ 
    type: 'timestamp', 
    nullable: true, 
    name: 'last_activity'
  })
  lastActivity: Date;

  @Column({ name: 'workspace_id' })
  workspaceId: string;

  @ManyToOne(() => Workspace)
  @JoinColumn({ name: 'workspace_id' })
  workspace: Workspace;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}