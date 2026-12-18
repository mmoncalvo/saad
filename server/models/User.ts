import crypto from 'node:crypto';
import { Column, DataType, DefaultScope, Model, PrimaryKey, Table } from 'sequelize-typescript';

/** Personas que pueden entrar al panel. Todas tienen los mismos permisos. */
@DefaultScope(() => ({ attributes: { exclude: ['passwordHash'] } }))
@Table({ tableName: 'users' })
export class User extends Model {
  @PrimaryKey @Column({ type: DataType.STRING, defaultValue: () => crypto.randomUUID() }) id!: string;
  @Column({ type: DataType.STRING, allowNull: false, unique: true }) username!: string;
  @Column({ type: DataType.STRING, allowNull: false }) passwordHash!: string;
  /** Sube al cambiar la contraseña: los tokens firmados con un valor anterior dejan de valer (cierra las demás sesiones). */
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 }) tokenVersion!: number;

  declare createdAt: Date;
}
