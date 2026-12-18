// Secciones de la página (estructura fija, no administrable).
export type SectionId = 'inicio' | 'eventos' | 'quienes-somos' | 'proyectos' | 'autoridades' | 'contacto';

export const navigation: { id: SectionId; label: string }[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'eventos', label: 'Eventos' },
  { id: 'quienes-somos', label: 'Quiénes somos' },
  { id: 'proyectos', label: 'Proyectos' },
  { id: 'autoridades', label: 'Autoridades' },
  { id: 'contacto', label: 'Contacto' },
];
