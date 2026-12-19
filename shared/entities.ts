// Listados editables del panel: campos de cada formulario y textos de cada listado.

/**
 * markdown: texto largo con formato (subtítulos, listas, enlaces).
 * year: selector de año · yearRange: selectores Desde/Hasta, guardados como "2012–2017" (o "2026" si es un solo año).
 * image: foto que se sube desde el formulario; se guarda el id de la imagen.
 */
export type FieldType = 'image' | 'text' | 'textarea' | 'markdown' | 'year' | 'yearRange' | 'date' | 'email' | 'url' | 'password' | 'checkbox';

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

export const entityKinds = ['events', 'periods', 'history', 'authorities', 'projects', 'gallery', 'links', 'socials'] as const;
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
  periods: {
    empty: 'Todavía no hay etapas cargadas.',
    singular: 'etapa',
    feminine: true,
    plural: 'Etapas',
    sortable: true,
    titleField: 'period',
    fields: [
      { name: 'period', label: 'Período', type: 'yearRange', required: true, help: 'Sin año final, la etapa es de un solo año.' },
      { name: 'summary', label: 'Característica principal', type: 'textarea', wide: true },
      pendingField,
    ],
  },
  history: {
    empty: 'La historia todavía está vacía.',
    singular: 'hito',
    plural: 'Historia',
    sortable: true,
    titleField: 'title',
    fields: [
      { name: 'year', label: 'Año', type: 'year', required: true },
      { name: 'date', label: 'Fecha', type: 'text', placeholder: '15 de febrero', help: 'Opcional: día o mes dentro del año.' },
      {
        name: 'title',
        label: 'Título',
        type: 'text',
        wide: true,
        help: 'Sin título, el texto se muestra como introducción del año.',
      },
      { name: 'description', label: 'Texto', type: 'markdown', wide: true },
      pendingField,
    ],
  },
  authorities: {
    empty: 'Todavía no hay autoridades ni miembros cargados.',
    singular: 'integrante',
    plural: 'Autoridades y miembros',
    sortable: true,
    titleField: 'name',
    fields: [
      { name: 'group', label: 'Grupo', type: 'text', required: true, placeholder: 'Consejo Directivo', help: 'Los integrantes seguidos del mismo grupo se muestran juntos.' },
      { name: 'role', label: 'Cargo', type: 'text', placeholder: 'Presidente', help: 'Opcional.' },
      { name: 'name', label: 'Nombre', type: 'text', required: true, wide: true, placeholder: 'Prof. Nombre Apellido' },
      { name: 'note', label: 'Nota', type: 'textarea', wide: true, help: 'Opcional: aclaración que se muestra debajo del nombre.' },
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
      { name: 'title', label: 'Título', type: 'text', required: true, wide: true },
      {
        name: 'slug',
        label: 'Dirección de la página',
        type: 'text',
        placeholder: 'paseo-solar',
        help: 'Vacío = se arma con el título.',
      },
      { name: 'summary', label: 'Resumen', type: 'textarea', wide: true, help: 'Se muestra en la tarjeta de la sección Proyectos.' },
      {
        name: 'body',
        label: 'Texto completo',
        type: 'markdown',
        wide: true,
        help: 'Con texto, el proyecto tiene página propia ("Leer más").',
      },
      pendingField,
    ],
  },
  gallery: {
    empty: 'Todavía no hay fotos en la galería.',
    singular: 'foto',
    feminine: true,
    plural: 'Galería',
    sortable: false,
    titleField: 'caption',
    fields: [
      { name: 'imageId', label: 'Foto', type: 'image', required: true, wide: true },
      { name: 'caption', label: 'Leyenda', type: 'textarea', required: true, wide: true, help: 'Qué pasó, dónde y quiénes: se muestra al ampliar la foto.' },
      { name: 'date', label: 'Fecha', type: 'date', help: 'Vacío = a confirmar. Las fotos se ordenan de la más nueva a la más vieja.' },
      {
        name: 'alt',
        label: 'Descripción de la imagen',
        type: 'textarea',
        wide: true,
        help: 'Opcional: qué se ve en la foto, para quien usa lector de pantalla. Vacío = se usa la leyenda.',
      },
      pendingField,
    ],
  },
  links: {
    empty: 'Todavía no hay enlaces cargados.',
    singular: 'enlace',
    plural: 'Enlaces',
    sortable: true,
    titleField: 'label',
    fields: [
      { name: 'group', label: 'Grupo', type: 'text', required: true, placeholder: 'Proyectos asociados', help: 'Por ejemplo: Proyectos asociados o Entidades relacionadas.' },
      { name: 'label', label: 'Nombre', type: 'text', required: true, wide: true },
      { name: 'url', label: 'Enlace', type: 'url', required: true, wide: true, placeholder: 'https://…' },
      { name: 'description', label: 'Descripción', type: 'textarea', wide: true, help: 'Opcional.' },
    ],
  },
  socials: {
    empty: 'Todavía no hay redes sociales.',
    singular: 'red social',
    feminine: true,
    plural: 'Redes sociales',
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
  { name: 'aboutOrigins', label: 'Quiénes somos: orígenes e historia', type: 'textarea', wide: true },
];

export const contactFields: FieldConfig[] = [
  { name: 'contactEmail', label: 'Correo', type: 'email' },
  { name: 'contactPhone', label: 'Teléfono', type: 'text' },
  { name: 'contactAddress', label: 'Dirección', type: 'textarea', wide: true },
];

const usernameField: FieldConfig = {
  name: 'username',
  label: 'Usuario',
  type: 'text',
  required: true,
  wide: true,
  help: 'De 3 a 40 caracteres: minúsculas, números, punto o guiones.',
};

export const newUserFields: FieldConfig[] = [
  usernameField,
  { name: 'password', label: 'Contraseña', type: 'password', required: true, help: 'De 8 a 72 caracteres.' },
  { name: 'confirmPassword', label: 'Repetir contraseña', type: 'password', required: true },
  {
    name: 'currentPassword',
    label: 'Tu contraseña',
    type: 'password',
    required: true,
    wide: true,
    help: 'La tuya, para confirmar que sos vos quien agrega el usuario.',
  },
];

/** Campos para editar un usuario. Para cambiar una contraseña (la propia o la de otro) se pide la de quien edita. */
export const userEditFields = (isSelf: boolean): FieldConfig[] => [
  usernameField,
  { name: 'password', label: 'Nueva contraseña', type: 'password', help: 'Vacío = no se cambia. De 8 a 72 caracteres.' },
  { name: 'confirmPassword', label: 'Repetir nueva contraseña', type: 'password' },
  {
    name: 'currentPassword',
    label: 'Tu contraseña actual',
    type: 'password',
    wide: true,
    help: isSelf ? 'Solo hace falta para cambiar tu contraseña.' : 'La tuya: solo hace falta para cambiarle la contraseña.',
  },
];

/** Años que ofrecen los selectores: desde la fundación de la SAAD hasta unos años adelante, el más reciente primero. */
export const FIRST_YEAR = 1987;
export function selectableYears(now = new Date()) {
  const last = now.getFullYear() + 5;
  return Array.from({ length: last - FIRST_YEAR + 1 }, (_, i) => String(last - i));
}
