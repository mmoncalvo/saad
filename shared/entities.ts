// Listados editables del panel: campos de cada formulario y textos de cada listado.

export type FieldType = 'text' | 'textarea' | 'date' | 'email' | 'url' | 'password' | 'checkbox';

export type FieldConfig = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  help?: string;
  /** Ocupa todo el ancho del formulario. */
  wide?: boolean;
};

export const entityKinds = ['events', 'history', 'projects', 'authorities', 'socials'] as const;
export type EntityKind = (typeof entityKinds)[number];

const pendingField: FieldConfig = {
  name: 'pending',
  label: 'Contenido pendiente',
  type: 'checkbox',
  help: 'Se muestra en el sitio con un aviso de que falta completarlo.',
  wide: true,
};

export const entityConfig: Record<
  EntityKind,
  {
    singular: string;
    plural: string;
    /** Para concordar "Nuevo/Nueva". */
    feminine?: boolean;
    /** Texto del listado vacío. */
    empty: string;
    sortable: boolean;
    titleField: string;
    fields: FieldConfig[];
  }
> = {
  events: {
    empty: 'Todavía no hay eventos cargados.',
    singular: 'evento',
    plural: 'Eventos',
    sortable: false,
    titleField: 'title',
    fields: [
      { name: 'title', label: 'Título', type: 'text', required: true, wide: true },
      { name: 'date', label: 'Fecha', type: 'date', help: 'Vacío = a confirmar.' },
      { name: 'time', label: 'Hora', type: 'text', placeholder: '20:30' },
      { name: 'location', label: 'Lugar', type: 'text', wide: true },
      { name: 'description', label: 'Descripción', type: 'textarea', wide: true },
      pendingField,
    ],
  },
  history: {
    empty: 'La línea de tiempo todavía está vacía.',
    singular: 'hito',
    plural: 'Historia',
    sortable: true,
    titleField: 'title',
    fields: [
      { name: 'period', label: 'Año o período', type: 'text', required: true, placeholder: '1987 o 1987–2011' },
      { name: 'title', label: 'Título', type: 'text', required: true },
      { name: 'description', label: 'Descripción', type: 'textarea', wide: true },
      pendingField,
    ],
  },
  projects: {
    empty: 'Todavía no hay proyectos cargados.',
    singular: 'proyecto',
    plural: 'Proyectos',
    sortable: true,
    titleField: 'title',
    fields: [
      { name: 'title', label: 'Título', type: 'text', required: true },
      { name: 'status', label: 'Estado', type: 'text', placeholder: 'En curso, finalizado…' },
      { name: 'description', label: 'Descripción', type: 'textarea', wide: true },
      pendingField,
    ],
  },
  authorities: {
    empty: 'Todavía no hay autoridades cargadas.',
    singular: 'cargo',
    plural: 'Autoridades',
    sortable: true,
    titleField: 'role',
    fields: [
      { name: 'role', label: 'Cargo', type: 'text', required: true },
      { name: 'name', label: 'Nombre', type: 'text', required: true },
      pendingField,
    ],
  },
  socials: {
    empty: 'Todavía no hay redes ni enlaces.',
    singular: 'red social',
    feminine: true,
    plural: 'Redes y enlaces',
    sortable: true,
    titleField: 'label',
    fields: [
      { name: 'label', label: 'Nombre', type: 'text', required: true, placeholder: 'Instagram' },
      { name: 'url', label: 'Enlace', type: 'url', required: true, placeholder: 'https://…' },
    ],
  },
};

export const settingsFields: FieldConfig[] = [
  { name: 'name', label: 'Nombre de la sociedad', type: 'text', required: true, wide: true },
  { name: 'shortName', label: 'Sigla', type: 'text', required: true },
  { name: 'tagline', label: 'Frase del inicio', type: 'text' },
  { name: 'description', label: 'Descripción para buscadores', type: 'textarea', wide: true },
  { name: 'aboutIntro', label: 'Quiénes somos: presentación', type: 'textarea', wide: true },
  { name: 'aboutMission', label: 'Quiénes somos: segundo párrafo (opcional)', type: 'textarea', wide: true },
];

export const contactFields: FieldConfig[] = [
  { name: 'contactEmail', label: 'Correo', type: 'email' },
  { name: 'contactPhone', label: 'Teléfono', type: 'text' },
  { name: 'contactAddress', label: 'Dirección', type: 'textarea', wide: true },
];

export const newUserFields: FieldConfig[] = [
  { name: 'username', label: 'Usuario', type: 'text', required: true, wide: true, help: 'De 3 a 40 caracteres: minúsculas, números, punto o guiones.' },
  { name: 'password', label: 'Contraseña', type: 'password', required: true, wide: true, help: 'Mínimo 8 caracteres.' },
];

export const passwordFields: FieldConfig[] = [
  { name: 'currentPassword', label: 'Contraseña actual', type: 'password', required: true, wide: true },
  { name: 'newPassword', label: 'Nueva contraseña', type: 'password', required: true, help: 'Mínimo 8 caracteres.' },
  { name: 'confirmPassword', label: 'Repetir nueva contraseña', type: 'password', required: true },
];
