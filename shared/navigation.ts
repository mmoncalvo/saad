// Secciones de la página (estructura fija, no administrable), en el orden del documento de contenidos.
export type SectionId = 'inicio' | 'eventos' | 'quienes-somos' | 'linea-de-tiempo' | 'autoridades' | 'proyectos' | 'galeria' | 'contacto';

// linea-de-tiempo: sección de prueba, fuera del menú.
export const navigation: { id: SectionId; label: string }[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'eventos', label: 'Eventos' },
  { id: 'quienes-somos', label: 'Quiénes somos' },
  { id: 'autoridades', label: 'Autoridades' },
  { id: 'proyectos', label: 'Proyectos' },
  { id: 'galeria', label: 'Galería' },
  { id: 'contacto', label: 'Contacto' },
];
