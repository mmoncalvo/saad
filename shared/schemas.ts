// Validación compartida por la API y los formularios del panel. Los mensajes se muestran al usuario.
import { z } from 'zod';
import type { EntityKind } from './entities.js';

const text = (max = 500) => z.string().trim().max(max, `Máximo ${max} caracteres`);
const required = (max = 500) => text(max).min(1, 'Obligatorio');
const longText = text(5000);
const optionalText = (max = 500) => text(max).default('');
const pending = z.boolean().default(false);
const optionalDate = z.preprocess(
  (v) => (v === '' || v == null ? null : v),
  z.iso.date({ message: 'Fecha inválida' }).nullable(),
);

export const entitySchemas = {
  events: z.object({
    title: required(200),
    date: optionalDate.default(null),
    time: optionalText(50),
    location: optionalText(200),
    description: longText.default(''),
    pending,
  }),
  history: z.object({ period: required(50), title: required(200), description: longText.default(''), pending }),
  projects: z.object({ title: required(200), status: optionalText(100), description: longText.default(''), pending }),
  authorities: z.object({ role: required(100), name: required(200), pending }),
  socials: z.object({
    label: required(100),
    url: z.url({ protocol: /^https?$/, message: 'Debe ser un enlace http(s) válido' }),
  }),
} satisfies Record<EntityKind, z.ZodType>;

export const settingsSchema = z.object({
  name: required(200),
  shortName: required(30),
  tagline: optionalText(200),
  description: optionalText(500),
  aboutIntro: longText.default(''),
  aboutMission: longText.default(''),
});

export const contactSchema = z.object({
  contactEmail: z.union([z.literal(''), z.email({ message: 'Correo inválido' })]).default(''),
  contactPhone: optionalText(50),
  contactAddress: optionalText(300),
});

export const loginSchema = z.object({
  username: z.string().trim().toLowerCase().min(1, 'Ingresá tu usuario'),
  password: z.string().min(1, 'Ingresá tu contraseña'),
});

export const newUserSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9._-]{3,40}$/, 'Entre 3 y 40 caracteres: letras, números, punto, guion'),
  password: z.string().min(8, 'Mínimo 8 caracteres').max(200),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, 'Obligatorio'),
    newPassword: z.string().min(8, 'Mínimo 8 caracteres').max(200),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'No coincide con la nueva contraseña',
  });

export const moveSchema = z.object({ direction: z.enum(['up', 'down']) });
