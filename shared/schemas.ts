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

// Años: cuatro cifras. Un período es "2012–2017" o un solo año ("2026"); el formulario los arma con selectores.
const yearText = z.string().trim().regex(/^\d{4}$/, 'Elegí un año');
const period = z
  .string()
  .trim()
  .superRefine((value, ctx) => {
    const match = /^(\d{4})?(?:–(\d{4}))?$/.exec(value);
    if (!match || value === '') return void ctx.addIssue({ code: 'custom', message: 'Elegí el año de inicio' });
    const [, from, to] = match;
    if (!from) return void ctx.addIssue({ code: 'custom', message: 'Elegí el año de inicio' });
    if (to && to <= from) ctx.addIssue({ code: 'custom', message: 'El año final tiene que ser posterior al inicial' });
  });

const httpUrl = z.url({ protocol: /^https?$/, message: 'Debe ser un enlace http(s) válido' });

export const entitySchemas = {
  events: z.object({
    title: required(200),
    date: optionalDate.default(null),
    time: optionalText(50),
    location: optionalText(200),
    description: longText.default(''),
    pending,
  }),
  periods: z.object({ period, summary: longText.default(''), pending }),
  history: z.object({
    year: yearText,
    date: optionalText(100),
    title: optionalText(200),
    description: longText.default(''),
    pending,
  }),
  authorities: z.object({
    group: required(100),
    role: optionalText(100),
    name: required(200),
    note: longText.default(''),
    pending,
  }),
  projects: z.object({
    title: required(200),
    slug: text(100)
      .toLowerCase()
      .regex(/^[a-z0-9-]*$/, 'Solo minúsculas sin tildes, números y guiones')
      .default(''),
    summary: longText.default(''),
    body: text(100_000).default(''),
    pending,
  }),
  gallery: z.object({
    imageId: z.string().trim().min(1, 'Elegí una foto').max(100),
    caption: required(1000),
    date: optionalDate.default(null),
    alt: optionalText(500),
    pending,
  }),
  links: z.object({ group: required(100), label: required(200), url: httpUrl, description: longText.default('') }),
  socials: z.object({
    label: required(100),
    url: httpUrl,
  }),
} satisfies Record<EntityKind, z.ZodType>;

export const settingsSchema = z.object({
  name: required(200),
  shortName: required(30),
  tagline: optionalText(200),
  description: optionalText(500),
  aboutIntro: longText.default(''),
  aboutOrigins: longText.default(''),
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

// Sin pasar a minúsculas antes de validar: una mayúscula es un error visible, como dice la ayuda del campo.
const username = z
  .string()
  .trim()
  .min(3, 'Mínimo 3 caracteres')
  .max(40, 'Máximo 40 caracteres')
  .regex(/^[a-z0-9._-]+$/, 'Solo minúsculas, números, punto o guiones');
// bcrypt usa solo los primeros 72 bytes: más largo, lo que sobra no cuenta.
const newPassword = z
  .string()
  .min(8, 'Mínimo 8 caracteres')
  .refine((v) => new TextEncoder().encode(v).length <= 72, 'Máximo 72 caracteres (menos con tildes o emojis)');

const matchingPasswords = {
  path: ['confirmPassword'],
  message: 'No coincide con la contraseña',
};

export const newUserSchema = z
  .object({
    username,
    password: newPassword,
    confirmPassword: z.string(),
    /** Contraseña de quien crea el usuario, para confirmar. */
    currentPassword: z.string().default(''),
  })
  .refine((d) => d.password === d.confirmPassword, matchingPasswords);

/** Edición de un usuario: contraseña vacía = no se cambia. Para cambiarla se pide la de quien edita (currentPassword). */
export const userUpdateSchema = z
  .object({
    username,
    currentPassword: z.string().default(''),
    password: z.union([z.literal(''), newPassword]).default(''),
    confirmPassword: z.string().default(''),
  })
  .refine((d) => d.password === d.confirmPassword, matchingPasswords);

export const moveSchema = z.object({ direction: z.enum(['up', 'down']) });
