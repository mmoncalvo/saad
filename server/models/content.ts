// Listados editables del sitio. "pending" marca contenido que falta completar: el sitio lo muestra con un aviso.
import crypto from 'node:crypto';
import { Column, DataType, Model, PrimaryKey, Table } from 'sequelize-typescript';

const id = () => crypto.randomUUID();

@Table({ tableName: 'events' })
export class Event extends Model {
  @PrimaryKey @Column({ type: DataType.STRING, defaultValue: id }) id!: string;
  @Column({ type: DataType.STRING, allowNull: false }) title!: string;
  /** AAAA-MM-DD; null = fecha a confirmar. */
  @Column(DataType.DATEONLY) date!: string | null;
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' }) time!: string;
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' }) location!: string;
  @Column({ type: DataType.TEXT, allowNull: false, defaultValue: '' }) description!: string;
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false }) pending!: boolean;
}

@Table({ tableName: 'history_entries' })
export class HistoryEntry extends Model {
  @PrimaryKey @Column({ type: DataType.STRING, defaultValue: id }) id!: string;
  @Column({ type: DataType.STRING, allowNull: false }) period!: string;
  @Column({ type: DataType.STRING, allowNull: false }) title!: string;
  @Column({ type: DataType.TEXT, allowNull: false, defaultValue: '' }) description!: string;
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 }) sortOrder!: number;
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false }) pending!: boolean;
}

@Table({ tableName: 'projects' })
export class Project extends Model {
  @PrimaryKey @Column({ type: DataType.STRING, defaultValue: id }) id!: string;
  @Column({ type: DataType.STRING, allowNull: false }) title!: string;
  @Column({ type: DataType.TEXT, allowNull: false, defaultValue: '' }) description!: string;
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' }) status!: string;
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 }) sortOrder!: number;
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false }) pending!: boolean;
}

@Table({ tableName: 'authorities' })
export class Authority extends Model {
  @PrimaryKey @Column({ type: DataType.STRING, defaultValue: id }) id!: string;
  @Column({ type: DataType.STRING, allowNull: false }) role!: string;
  @Column({ type: DataType.STRING, allowNull: false }) name!: string;
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 }) sortOrder!: number;
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false }) pending!: boolean;
}

@Table({ tableName: 'social_links' })
export class SocialLink extends Model {
  @PrimaryKey @Column({ type: DataType.STRING, defaultValue: id }) id!: string;
  @Column({ type: DataType.STRING, allowNull: false }) label!: string;
  @Column({ type: DataType.STRING, allowNull: false }) url!: string;
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 }) sortOrder!: number;
}
