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

@Table({ tableName: 'periods' })
export class Period extends Model {
  @PrimaryKey @Column({ type: DataType.STRING, defaultValue: id }) id!: string;
  @Column({ type: DataType.STRING, allowNull: false }) period!: string;
  @Column({ type: DataType.TEXT, allowNull: false, defaultValue: '' }) summary!: string;
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 }) sortOrder!: number;
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false }) pending!: boolean;
}

@Table({ tableName: 'history_entries' })
export class HistoryEntry extends Model {
  @PrimaryKey @Column({ type: DataType.STRING, defaultValue: id }) id!: string;
  @Column({ type: DataType.STRING, allowNull: false }) year!: string;
  /** Día o mes dentro del año, como texto libre ("15 de febrero"). */
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' }) date!: string;
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' }) title!: string;
  @Column({ type: DataType.TEXT, allowNull: false, defaultValue: '' }) description!: string;
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 }) sortOrder!: number;
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false }) pending!: boolean;
}

@Table({ tableName: 'authorities' })
export class Authority extends Model {
  @PrimaryKey @Column({ type: DataType.STRING, defaultValue: id }) id!: string;
  @Column({ type: DataType.STRING, allowNull: false }) group!: string;
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' }) role!: string;
  @Column({ type: DataType.STRING, allowNull: false }) name!: string;
  @Column({ type: DataType.TEXT, allowNull: false, defaultValue: '' }) note!: string;
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 }) sortOrder!: number;
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false }) pending!: boolean;
}

@Table({ tableName: 'projects' })
export class Project extends Model {
  @PrimaryKey @Column({ type: DataType.STRING, defaultValue: id }) id!: string;
  @Column({ type: DataType.STRING, allowNull: false }) title!: string;
  @Column({ type: DataType.STRING, allowNull: false, unique: true }) slug!: string;
  @Column({ type: DataType.TEXT, allowNull: false, defaultValue: '' }) summary!: string;
  /** Markdown de la página propia del proyecto. */
  @Column({ type: DataType.TEXT, allowNull: false, defaultValue: '' }) body!: string;
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 }) sortOrder!: number;
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false }) pending!: boolean;
}

@Table({ tableName: 'links' })
export class Link extends Model {
  @PrimaryKey @Column({ type: DataType.STRING, defaultValue: id }) id!: string;
  @Column({ type: DataType.STRING, allowNull: false }) group!: string;
  @Column({ type: DataType.STRING, allowNull: false }) label!: string;
  @Column({ type: DataType.STRING, allowNull: false }) url!: string;
  @Column({ type: DataType.TEXT, allowNull: false, defaultValue: '' }) description!: string;
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 }) sortOrder!: number;
}

@Table({ tableName: 'social_links' })
export class SocialLink extends Model {
  @PrimaryKey @Column({ type: DataType.STRING, defaultValue: id }) id!: string;
  @Column({ type: DataType.STRING, allowNull: false }) label!: string;
  @Column({ type: DataType.STRING, allowNull: false }) url!: string;
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 }) sortOrder!: number;
}

/** Imagen subida desde el panel, guardada en la base (en Render el disco no persiste): original reducido y miniatura. */
@Table({ tableName: 'media', updatedAt: false })
export class Media extends Model {
  @PrimaryKey @Column({ type: DataType.STRING, defaultValue: id }) id!: string;
  @Column({ type: DataType.STRING, allowNull: false }) mime!: string;
  @Column({ type: DataType.BLOB, allowNull: false }) data!: Buffer;
  @Column({ type: DataType.STRING, allowNull: false }) thumbMime!: string;
  @Column({ type: DataType.BLOB, allowNull: false }) thumb!: Buffer;
  @Column({ type: DataType.INTEGER, allowNull: false }) width!: number;
  @Column({ type: DataType.INTEGER, allowNull: false }) height!: number;
}

@Table({ tableName: 'gallery_photos' })
export class GalleryPhoto extends Model {
  @PrimaryKey @Column({ type: DataType.STRING, defaultValue: id }) id!: string;
  /** Media con la foto. */
  @Column({ type: DataType.STRING, allowNull: false }) imageId!: string;
  @Column({ type: DataType.TEXT, allowNull: false }) caption!: string;
  /** AAAA-MM-DD; null = fecha a confirmar. */
  @Column(DataType.DATEONLY) date!: string | null;
  /** Qué se ve en la foto, para lectores de pantalla; vacío = se usa la leyenda. */
  @Column({ type: DataType.STRING(500), allowNull: false, defaultValue: '' }) alt!: string;
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false }) pending!: boolean;
}
