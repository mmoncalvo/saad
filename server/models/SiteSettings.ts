import { Column, DataType, Model, PrimaryKey, Table } from 'sequelize-typescript';

/** Datos generales del sitio: una sola fila (id = 1). */
@Table({ tableName: 'site_settings', timestamps: false })
export class SiteSettings extends Model {
  @PrimaryKey @Column({ type: DataType.INTEGER, defaultValue: 1 }) id!: number;
  @Column({ type: DataType.STRING, allowNull: false }) name!: string;
  @Column({ type: DataType.STRING, allowNull: false }) shortName!: string;
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' }) tagline!: string;
  @Column({ type: DataType.TEXT, allowNull: false, defaultValue: '' }) description!: string;
  @Column({ type: DataType.TEXT, allowNull: false, defaultValue: '' }) aboutIntro!: string;
  @Column({ type: DataType.TEXT, allowNull: false, defaultValue: '' }) aboutMission!: string;
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' }) contactEmail!: string;
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' }) contactPhone!: string;
  @Column({ type: DataType.TEXT, allowNull: false, defaultValue: '' }) contactAddress!: string;
}
