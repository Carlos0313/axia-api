import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Workspace } from '../../workspaces/entities/workspace.entity';
import { ContactStage } from '../../contacts/entities/contact.entity';

export enum CampaignStatus {
  DRAFT = 'DRAFT',
  SCHEDULED = 'SCHEDULED',
  SENDING = 'SENDING',
  COMPLETED = 'COMPLETED',
}

export enum CampaignChannel {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  WHATSAPP = 'WHATSAPP',
}

@Entity('campaigns')
export class Campaign {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'workspace_id' })
  workspaceId: string;

  @ManyToOne(() => Workspace)
  @JoinColumn({ name: 'workspace_id' })
  workspace: Workspace;

  @Column('varchar', { length: 255 })
  name: string; // Nombre interno

  @Column('varchar', { length: 255, nullable: true })
  subject: string; 

  @Column({
    type: 'enum',
    enumName: 'campaign_channel_enum',
    enum: CampaignChannel,
    default: CampaignChannel.EMAIL,
  })
  channel: CampaignChannel;

  @Column({
    type: 'enum',
    enumName: 'campaign_status_enum',
    enum: CampaignStatus,
    default: CampaignStatus.DRAFT,
  })
  status: CampaignStatus;

  @Column({
    type: 'enum',
    enum: ContactStage,
    nullable: true,
    name: 'target_stage'
  })
  targetStage: ContactStage;

  @Column('jsonb')
  content: object;

  @Column({ type: 'timestamptz', nullable: true, name: 'scheduled_at' })
  scheduledAt: Date;

  @Column({ name: 'sent_count', default: 0 })
  sentCount: number;

  @Column({ 
    default: 0, 
    name: 'open_count'
  })
  openCount: number;

  @Column({ name: 'sent_at', type: 'timestamptz', nullable: true })
  sentAt: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}