// Contenido inicial del sitio, tomado del documento "PARA PÁGINA DE INTERNET" (14/12/2026) que envió la SAAD.
// Se corrigieron solo erratas evidentes; lo que el documento deja vacío queda marcado como pendiente.

export const initialSettings = {
  name: 'Sociedad Amigos de la Astronomía de Dolores',
  shortName: 'SAAD',
  tagline: 'Desde 1987',
  description:
    'Sociedad Amigos de la Astronomía de Dolores (S.A.A.D.), Soriano, Uruguay: la organización astronómica de aficionados más antigua del interior del país, fundada el 24 de marzo de 1987.',
  aboutIntro:
    'La Sociedad de Amigos de la Astronomía de Dolores (S.A.A.D.) es una histórica institución de aficionados a la astronomía en Dolores, Soriano, fundada el 24 de marzo de 1987. Es la organización astronómica de aficionados más antigua del interior de Uruguay.',
  aboutOrigins:
    'Surgió por iniciativa de un grupo de estudiantes de UTU (Escuela Técnica Dolores) y del Liceo Dr. Roberto Taruselli, acompañados por el profesor Norberto Cerrutti. A lo largo de casi cuatro décadas ha impulsado la observación del cielo, el cuidado y ajuste de telescopios y la difusión científica en la comunidad local.',
};

// El documento no trae próximos eventos.
const pendingEvent = {
  title: 'Evento a confirmar',
  location: 'Lugar a confirmar',
  description: 'Contenido pendiente: cargar título, fecha, hora, lugar y descripción.',
  pending: true,
};
export const initialEvents = [pendingEvent, pendingEvent];

export const initialPeriods = [
  { period: '1987–2001', summary: '', pending: true },
  { period: '2001–2011', summary: '', pending: true },
  { period: '2012–2017', summary: 'Consolidación institucional, conferencias y divulgación.' },
  { period: '2018–2019', summary: 'Incorporación de equipamiento y observaciones públicas.' },
  { period: '2020–2023', summary: 'Protección del cielo, BOCOSUR, astroturismo y actividades científicas.' },
  { period: '2026', summary: 'Paseo Solar del Uruguay y expansión educativa y territorial.' },
];

type Milestone = { year: string; date?: string; title?: string; description?: string; pending?: boolean };

const pendingYear = (year: string): Milestone => ({
  year,
  description: 'Contenido pendiente: faltan las actividades de este año.',
  pending: true,
});

export const initialHistory: Milestone[] = [
  {
    year: '2012',
    date: '31 de marzo',
    title: 'Conferencia de Andrea Sánchez',
    description:
      'La astrónoma y exobióloga Andrea Sánchez brindó una conferencia en la Biblioteca Municipal sobre las posibilidades de vida en el Universo.',
  },
  {
    year: '2012',
    date: '13 de abril',
    title: 'Reconocimiento del cielo de otoño',
    description: 'Se realizó una jornada de observación y reconocimiento del cielo otoñal en los patios del Museo Regional de Dolores.',
  },
  {
    year: '2012',
    date: 'Diciembre',
    title: 'Conferencia sobre la profecía maya',
    description: `El profesor Norberto Cerrutti ofreció en el Museo Regional una disertación titulada "La profecía Maya y el fin del mundo".

La actividad convocó aproximadamente a 40 personas y constituyó el cierre de las celebraciones del 25.º aniversario.`,
  },
  pendingYear('2013'),
  pendingYear('2014'),
  pendingYear('2015'),
  pendingYear('2016'),
  {
    year: '2017',
    date: '24 de marzo',
    title: '30 años de la institución',
    description: `El 24 de marzo de 2017 la institución cumplió 30 años.

El acontecimiento fue celebrado con una conferencia del profesor Alejandro Castelar, coordinador docente del Planetario de Montevideo. La exposición se tituló: "Otros soles, otras tierras". El conferencista abordó los descubrimientos de exoplanetas y las posibilidades de encontrar condiciones de habitabilidad fuera del Sistema Solar.

La actividad se desarrolló en la Biblioteca Municipal Iris de López Crespo y contó con la presencia de autoridades locales, docentes y público en general. Participaron integrantes fundadores de la institución, entre ellos Norberto Cerrutti, Gabriel Larronde y Freddy Planchón.

La celebración contó con el respaldo del Municipio, la Junta Departamental de Soriano y diversas instituciones y empresas locales.`,
  },
  {
    year: '2018',
    date: 'Enero',
    title: 'Conferencia de Milton Hourcade',
    description: `En enero de 2018 la institución recibió al investigador uruguayo Milton Hourcade, residente en Estados Unidos, quien brindó una conferencia pública sobre el fenómeno OVNI. Esta actividad tuvo una importante repercusión y permitió establecer un vínculo que posteriormente se traduciría en una donación de equipamiento astronómico.

También en 2018 se desarrollaron actividades de divulgación que prepararon el camino para una nueva etapa de observación instrumental.`,
  },
  { year: '2019', description: 'El año 2019 fue particularmente significativo para la historia de la SAAD.' },
  {
    year: '2019',
    date: '15 de febrero',
    title: 'Donación de un telescopio',
    description: `El investigador Milton Hourcade donó a la Sociedad un telescopio Celestron Astromaster 114, entregado en un acto realizado en la sede del Municipio de Dolores, encabezado por el alcalde Javier Utermark.

El instrumento fue destinado a las actividades de divulgación y a compartir observaciones con la comunidad educativa.

El Municipio recibió, además, un diploma de reconocimiento por su apoyo institucional y logístico a la Sociedad, colaboración que se venía desarrollando desde 2012.`,
  },
  {
    year: '2019',
    date: '23 de marzo',
    title: 'Primera Luz del telescopio',
    description: `En la chacra Casa Abierta, de Elisa Acosta, ubicada en el kilómetro 29,5 de la Ruta 96, se realizó la primera observación con el nuevo instrumento.

Se trabajó en el ajuste del telescopio, la observación de la Luna y la obtención de fotografías. La actividad fue registrada con una ficha técnica que incluye fecha, horario, ubicación geográfica, objeto observado y participantes.`,
  },
  {
    year: '2019',
    date: 'Abril',
    title: 'Conferencia del Dr. Tabaré Gallardo',
    description: `La Sociedad organizó su conferencia anual con la participación del reconocido astrónomo uruguayo Tabaré Gallardo. La temática estuvo vinculada a las poblaciones de cuerpos menores del Sistema Solar, asteroides y objetos más allá de Plutón.

También se realizó un encuentro académico con docentes e integrantes de la Sociedad.`,
  },
  {
    year: '2019',
    date: 'Julio',
    title: '50.º aniversario del primer alunizaje',
    description: `Se organizó una observación pública de la Luna en el espacio Vicente Betervide, utilizando el telescopio Celestron Astromaster 114.

La convocatoria recordó el cincuentenario de la llegada del ser humano a la Luna.`,
  },
  {
    year: '2020',
    description:
      'Este año marca una ampliación de los objetivos institucionales: la Sociedad comenzó a proyectar sus actividades más allá de la observación astronómica, incorporando la protección del cielo nocturno y el astroturismo.',
  },
  {
    year: '2020',
    date: 'Junio',
    title: 'Protección de la calidad del cielo',
    description: `En junio de 2020, Neville Charbonnier y Freddy Planchón presentaron ante el Ministerio de Turismo una propuesta para incorporar la contemplación del cielo estrellado como atractivo del turismo rural.

También se planteó ante el diputado Gustavo Zubía la creación de una Oficina de Protección de la Calidad del Cielo y una Comisión Nacional Interministerial para promover normas y recomendaciones contra la contaminación lumínica.

El planteo defendía el cielo oscuro como patrimonio natural, paisajístico, científico y turístico. Se introdujo asimismo el concepto de los territorios Starlight y la posibilidad de desarrollar el astroturismo en Uruguay.`,
  },
  {
    year: '2020',
    date: '21 de agosto',
    title: 'Visita del astrónomo Gonzalo Tancredi',
    description: `La Sociedad organizó dos conferencias del reconocido astrónomo uruguayo Gonzalo Tancredi:

- En Dolores: "La Ciencia de las Catástrofes Naturales: ¿cuándo y cuál es la próxima?".
- En Villa Soriano: "Cráteres de impactos, meteoros y meteoritos".

Las actividades se realizaron con la participación de la Dirección de Cultura de la Intendencia, el Liceo Taruselli, la Sala de Profesores de Geografía y el Observatorio de Astronomía del Liceo.

La visita también tuvo importancia para el desarrollo de un proyecto científico posterior.`,
  },
  {
    year: '2021',
    title: 'Incorporación a la red BOCOSUR',
    description: `Uno de los proyectos científicos de mayor relevancia fue la incorporación del Liceo Taruselli a la iniciativa BOCOSUR, una red de observación y detección de bólidos en el Cono Sur.

El proyecto, vinculado al Departamento de Astronomía de la Facultad de Ciencias de la Universidad de la República, buscaba generar bases de datos de meteoros y contribuir a la identificación de lluvias de estrellas, bólidos y posibles meteoritos.

Dolores fue seleccionada como Estación 7 de la red. Los responsables locales fueron:

- Por el Liceo Taruselli: la profesora Alejandra Banchero.
- Por la comunidad de aficionados: Freddy Planchón.
- Como colaboradores: Gary Erramuspe, Neville Charbonnier y Carlos Andrés Planchón.
- También participaron estudiantes liceales: Alexander Barale, Samuel Della Bernarda y Cristian Mediza.

El antecedente inmediato había sido la visita de Gonzalo Tancredi al Liceo Taruselli en agosto de 2020, cuando se definió el lugar físico previsto para la instalación.`,
  },
  {
    year: '2022',
    date: '24 de marzo',
    title: '35 años de la Sociedad',
    description: `El 24 de marzo de 2022 la Sociedad celebró sus 35 años de existencia. Entre las actividades previstas se destacaron:

- La preparación de un espacio dedicado a la Astronomía en la Biblioteca Municipal.
- La organización de una charla a cargo de Alejandro Galli, integrante de la Sociedad, cuyo nombre había sido conferido a un asteroide en reconocimiento a su aporte a la Astronomía.
- El trabajo de recuperación y examen de un telescopio Meade que había sido donado al Liceo Taruselli.

Este aniversario refleja la continuidad de la relación entre la SAAD, los centros educativos y las instituciones culturales de Dolores.`,
  },
  { year: '2023', description: 'El año 2023 tuvo un significado institucional y simbólico muy importante.' },
  {
    year: '2023',
    date: '24 de marzo',
    title: 'Homenaje al profesor Norberto Cerrutti',
    description: `En el 36.º aniversario de la Sociedad se anunció la designación del área de Astronomía de la Biblioteca Municipal Iris de López Crespo con el nombre de Norberto Cerrutti.

El homenaje reconoció su trayectoria como docente de Astronomía y Química del Liceo Taruselli y su condición de primer presidente de la SAAD, cargo que desempeñó desde 1987 hasta 2020.

En 2020 había sido sucedido por el profesor Neville Charbonnier, mientras que Cerrutti pasó a ocupar la presidencia de honor.`,
  },
  {
    year: '2023',
    date: '11 al 13 de mayo',
    title: 'Impacto Asteroide',
    description: `La Sociedad organizó un ciclo de cuatro actividades en Dolores y Villa Soriano. El programa comprendió:

1. Conferencia "Meteoros, meteoritos, impactitas: rastros del espacio exterior", a cargo del astrónomo Gonzalo Tancredi y del geólogo Claudio Gaucher.
2. Donación de libros de la Asociación de Aficionados a la Astronomía de Montevideo al Espacio Norberto Cerrutti.
3. Fiesta del Sol, en Plaza Constitución de Dolores, con seis telescopios provistos de filtros para observar las manchas solares.
4. Primera Star Fest de Villa Soriano, un encuentro de astroturismo desarrollado entre las 18 y las 23 horas.

La propuesta reunió a instituciones educativas, culturales, científicas y turísticas de ambas localidades.`,
  },
  pendingYear('2024'),
  pendingYear('2025'),
  {
    year: '2026',
    description:
      'El año 2026 representa una nueva etapa en la proyección de la Sociedad, con el desarrollo del Paseo Solar del Uruguay.',
  },
  {
    year: '2026',
    date: 'Junio',
    title: 'Participación en una expedición científica internacional',
    description: `El integrante de la Sociedad Alejandro Galli participó en una expedición científica en la zona rural de Cuchillo-Có, provincia de La Pampa, Argentina.

La misión estuvo orientada a localizar fragmentos de un superbólido y contó con la participación de científicos de Uruguay y Argentina, entre ellos Gonzalo Tancredi.

Esta participación demuestra la vinculación de integrantes de la SAAD con investigaciones astronómicas que trascienden el ámbito local.`,
  },
  {
    year: '2026',
    date: 'Agosto',
    title: 'Intervención de la Rambla El Prado',
    description: `Se realizó la representación a escala del Sistema Solar en la Rambla El Prado de Dolores.

Participaron estudiantes de Arte y Diseño del Liceo Taruselli, bajo la orientación de las profesoras Virginia Pagano y Cris Utermark. También intervinieron el artista Juan Sosa Di Cono, María Luisa Aquino, la directora del Observatorio de Astronomía del Liceo Taruselli, Alejandra Banchero, y Freddy Planchón, director del proyecto en representación de la SAAD.

La supervisión científica de las dimensiones y distancias estuvo a cargo del astrónomo Gonzalo Tancredi. Se anunció la extensión del proyecto a otros centros educativos de la región.`,
  },
  {
    year: '2026',
    date: 'Setiembre',
    title: 'Expansión del proyecto',
    description: `Las actividades continuaron con intervenciones en el Liceo Taruselli y la Escuela N.º 64 de Paso de la Arena. Se incorporaron representaciones de objetos transneptunianos y cuerpos menores del Sistema Solar.

En la Escuela N.º 64, los estudiantes desarrollaron maquetas del Sistema Solar con materiales reutilizados y recibieron a integrantes de la SAAD para actividades de divulgación científica.`,
  },
];

const board = 'Consejo Directivo';
const honorary = 'Presidencia de honor';
const members = 'Miembros';

export const initialAuthorities = [
  { group: board, role: 'Presidente', name: 'Prof. Neville Charbonnier' },
  { group: board, role: 'Srio. Gral. Director', name: 'Sr. Freddy Planchón' },
  { group: board, role: 'Tesorero', name: 'Prof. Gary Erramuspe' },
  { group: board, role: 'Consejero', name: 'Sr. Marcelo Möller' },
  { group: board, role: 'Consejera', name: 'Prof. Brenda Pesce' },
  { group: honorary, role: 'Presidente de honor', name: 'Prof. Norberto Cerrutti' },
  { group: members, name: 'Prof. Alejandra Banchero', note: 'Directora del Observatorio del Liceo Dr. Roberto Taruselli (Dolores).' },
  { group: members, name: 'Prof. Eloísa Rovetta', note: 'Directora del Observatorio del Liceo Prof. José M. Campos (Mercedes).' },
  { group: members, name: 'Prof. Fernando Fredes' },
  {
    group: members,
    name: 'Sr. Alejandro Galli',
    note: 'Es también miembro directivo de la Fundación Universo. El asteroide 598719 fue designado en su honor en febrero de 2022: Alegalli.',
  },
  { group: members, name: 'Sr. Lautaro González' },
  { group: members, name: 'Sr. Gabriel Larronde' },
  { group: members, name: 'Sra. Sofía Paredes' },
  { group: members, name: 'Sr. Carlos Planchón' },
  { group: members, name: 'Sr. Mateo Planchón' },
  { group: members, name: 'Sr. Pablo Sandoval' },
  { group: members, name: 'Sr. Federico Vasalli' },
  {
    group: members,
    role: 'Miembro de honor',
    name: 'Sr. Milton Hourcade',
    note: 'Residente en Estados Unidos. En 1958 cofundó en Uruguay el Centro de Investigación de Objetos Voladores Inidentificados (CIOVI), una agrupación pionera en la región que operó durante unas cinco décadas analizando reportes y denuncias. La metodología y el trabajo de CIOVI sirvieron como antecedente para la creación posterior de la Comisión Receptora e Investigadora de Denuncias de Objetos Voladores No Identificados (CRIDOVNI) de la Fuerza Aérea Uruguaya en 1979.',
  },
];

const paseoSolar = `Su mayor valor es que convierte a Uruguay en un aula de Astronomía a cielo abierto, donde el conocimiento científico sale de los libros y ocupa el territorio.

Su propósito es acercar la Astronomía a la población mediante una experiencia que permita comprender las enormes dimensiones del Sistema Solar, las distancias entre los planetas y la relación entre sus tamaños, de una manera visual, didáctica y participativa.

La idea central es transformar un recorrido por el territorio en un viaje imaginario por el Sistema Solar.

## ¿Cómo funciona?

Se establece una escala proporcional en la que cada unidad astronómica (UA), que equivale a la distancia media entre la Tierra y el Sol, se representa mediante una distancia determinada en el territorio. De esta manera:

- El Sol tiene una ubicación de referencia.
- Los planetas se distribuyen geográficamente según sus distancias reales relativas en la rambla El Prado.
- Cada planeta cuenta con una representación artística.
- Los visitantes pueden recorrer el sistema planetario caminando.

No se trata solamente de colocar esculturas de planetas: se busca que las personas experimenten físicamente las distancias que existen en el espacio.

## El recorrido uruguayo: de Dolores a Laguna Merín

La propuesta impulsada por la Sociedad Amigos de la Astronomía de Dolores (SAAD) tiene una característica singular: utiliza el territorio nacional para representar el Sistema Solar. El recorrido tiene como referencias:

- **Dolores, Soriano:** punto de partida del proyecto, donde se desarrolla la representación del Sol y los planetas en la Rambla El Prado, junto con otras intervenciones educativas.
- **Localidades intermedias:** participan mediante representaciones artísticas, murales y referencias a cuerpos menores del Sistema Solar.
- **Laguna Merín, Cerro Largo:** extremo oriental del recorrido, donde se proyecta representar las regiones más alejadas del Sistema Solar.

La escala adoptada es de 5,17 metros por cada unidad astronómica (UA). Esto permite representar desde los planetas hasta regiones exteriores como el Cinturón de Kuiper y la Nube de Oort.

## ¿Qué lo hace diferente?

El Paseo Solar no es solamente un atractivo turístico. Es una propuesta que integra cinco dimensiones:

1. **Científica:** divulgar conocimientos sobre Astronomía y las dimensiones del universo.
2. **Educativa:** involucrar escuelas, liceos, docentes y estudiantes.
3. **Cultural:** incorporar artistas y expresiones propias de cada localidad.
4. **Turística:** crear un itinerario de interés nacional.
5. **Territorial:** vincular comunidades de distintos departamentos mediante un proyecto común.

La primera etapa, Región Dolores, fue inaugurada simbólicamente el 13 de agosto de 2026, con la participación prevista del astrónomo Gonzalo Tancredi.`;

const laboratorio = `La Astronomía constituye una de las disciplinas científicas con mayor capacidad para despertar la curiosidad, estimular el pensamiento crítico y promover el interés por el conocimiento científico y tecnológico.

La posibilidad de observar directamente el cielo, reconocer sus componentes, estudiar los movimientos de los cuerpos celestes y comprender los fenómenos astronómicos representa una herramienta educativa de enorme valor, particularmente en la formación de estudiantes de enseñanza media.

En este contexto, el Observatorio de Astronomía del Liceo Dr. Roberto Taruselli de Dolores impulsa la creación de un espacio destinado a funcionar simultáneamente como "Laboratorio de Astronomía y Observatorio Astronómico", aprovechando las instalaciones existentes en uno de los salones del centro educativo.`;

const lunas = `La propuesta parte de una constatación sencilla: el cielo es universal, pero las formas en que las sociedades humanas lo observan, lo nombran y lo incorporan a su cultura son diversas. La Luna, presente en todas las civilizaciones y visible desde todos los territorios, constituye uno de los mejores puntos de encuentro entre astronomía, naturaleza, educación, antropología, historia y cultura.

## Una nomenclatura situada en el hemisferio sur

Los nombres tradicionales de las lunas llenas, ampliamente difundidos en la actualidad, tienen su origen en pueblos nativos de América del Norte y en tradiciones anglosajonas. Estas denominaciones responden a patrones estacionales, climáticos y biológicos propios del hemisferio norte. El presente trabajo analiza dicha nomenclatura y propone una adaptación contextualizada al Cono Sur sudamericano, basada en indicadores ecológicos regionales, especies nativas y dinámicas ambientales locales. Se plantea que esta resignificación contribuye a fortalecer la identidad biocultural y el vínculo entre sociedad y naturaleza.

*Palabras clave: luna llena, nomenclatura, Cono Sur, etnoastronomía, biodiversidad, cultura.*

### Abstract

Traditional full moon names originate from Native American and Anglo-Saxon cultures, reflecting seasonal and ecological patterns of the Northern Hemisphere. This paper analyzes such nomenclature and proposes an alternative adapted to the South American Southern Cone, based on regional ecological indicators and native biodiversity. This approach aims to strengthen biocultural identity and the relationship between society and nature.

*Keywords: full moon, nomenclature, Southern Cone, ethnoastronomy, biodiversity, culture.*

## 1. Introducción

La observación de los ciclos lunares ha sido fundamental en diversas culturas como herramienta de organización temporal y simbólica. En particular, la asignación de nombres a las lunas llenas mensuales refleja la relación entre las sociedades humanas y su entorno natural (Aveni, 2001).

En América del Norte, estos nombres surgieron a partir de la observación de fenómenos estacionales recurrentes, tales como nevadas, floraciones o migraciones animales (National Geographic, 2020). No obstante, su uso generalizado en el hemisferio sur resulta problemático debido a la inversión de las estaciones y a las diferencias ecológicas.

Esas denominaciones poseen un indudable valor histórico y cultural. Sin embargo, su utilización universal genera una oportunidad para formular una pregunta: ¿qué elementos de nuestro propio territorio podrían inspirar una nomenclatura lunar sudamericana?

La SAAD considera que América del Sur posee una extraordinaria riqueza biológica, geográfica y cultural capaz de generar un sistema propio de referencias. No se trataría de negar o sustituir las tradiciones existentes, sino de incorporar una perspectiva sudamericana al diálogo cultural en torno a la Luna.

## 2. Nomenclatura tradicional de las lunas llenas

El sistema tradicional incluye las siguientes denominaciones mensuales: Luna del Lobo, Luna de Nieve, Luna de Gusano, Luna Rosada, Luna de Flores, Luna de Fresa, Luna de Ciervo, Luna de Esturión, Luna de Cosecha, Luna del Cazador, Luna del Castor y Luna Fría.

Asimismo, se reconoce la denominada Luna Azul, definida como la segunda luna llena dentro de un mismo mes calendario (NASA, 2023).

Estas denominaciones reflejan condiciones propias del hemisferio norte, lo que limita su aplicabilidad en otras regiones.

## 3. Metodología

El presente estudio adopta un enfoque cualitativo basado en:

- Observación de fenómenos naturales del Cono Sur.
- Identificación de especies representativas según estacionalidad.
- Revisión bibliográfica de fuentes ecológicas y culturales.

## 4. Doce lunas, doce referencias del continente

Como primera aproximación, proponemos las siguientes denominaciones:

### Enero: Luna del Lobo Marino

El lobo marino sudamericano (*Otaria flavescens*) constituye una de las especies más representativas de los ecosistemas marinos australes y forma parte del paisaje natural de numerosas regiones costeras del continente.

En el océano Pacífico se encuentra en las costas de Perú y Chile, así como en las islas Galápagos y la Isla de la Plata, en Ecuador. Individuos dispersos han sido observados también en las islas Malpelo y Gorgona, en Colombia, e incluso en Panamá. En el Atlántico habita las costas de Uruguay y Argentina, además de los archipiélagos de las Islas Malvinas y las Islas Sandwich del Sur.

Durante este período nacen muchas de sus crías, iniciando un nuevo ciclo de vida en las colonias reproductivas.

### Febrero: Luna del Yacaré

El yacaré, tanto en sus variedades overo como negro, es una especie emblemática de los humedales sudamericanos. Durante febrero, en pleno verano austral, gran parte de su actividad está orientada al cuidado de los nidos y a la regulación de la temperatura frente al intenso calor.

Habita en humedales de agua dulce, ríos de curso lento, lagunas y praderas inundables de la Sudamérica tropical y subtropical.

### Marzo: Luna de la Mariposa Monarca del Sur

En esta época los ejemplares adultos de la mariposa monarca del sur vuelan activamente en busca de néctar para acumular energía antes de la llegada de temperaturas más bajas. Su presencia recuerda los ciclos de metamorfosis, migración y renovación presentes en la naturaleza.

Vive principalmente en pastizales, arbustales, matorrales, bordes de bosques, parques y jardines urbanos de la mitad austral de Sudamérica.

### Abril: Luna del Hornero

El hornero (*Furnarius rufus*) es ampliamente reconocido por su singular nido de barro, considerado una de las construcciones más características de la fauna sudamericana.

Durante esta época comienza la construcción de nuevos nidos en preparación para los meses más fríos del año. Habita principalmente en Uruguay, Argentina, Paraguay, Bolivia y Brasil.

### Mayo: Luna del Carpincho o Capibara

Se conserva deliberadamente la doble denominación para reconocer la diversidad lingüística y cultural del continente.

El carpincho o capibara (*Hydrochoerus hydrochaeris*), el roedor más grande del mundo, desarrolla buena parte de su actividad reproductiva durante esta época en numerosas regiones húmedas, particularmente en el norte de Sudamérica.

Está presente en casi todos los países sudamericanos, con excepción de Chile.

### Junio: Luna del Pingüino

Los pingüinos (*Spheniscidae*) constituyen uno de los grupos de aves mejor adaptados a los ambientes fríos y oceánicos. Durante este período, el pingüino emperador (*Aptenodytes forsteri*) mantiene el huevo sobre sus patas durante la incubación, enfrentando condiciones extremas para garantizar la continuidad de la especie.

Habita exclusivamente en la Antártida, ocupando las regiones costeras, el hielo marino circundante y las plataformas de hielo del continente.

### Julio: Luna del Pejerrey

El pejerrey (*Odontesthes bonariensis*) incrementa su actividad durante esta época y se vuelve más visible para quienes viven junto a los cuerpos de agua.

Prospera en ambientes de agua dulce o ligeramente salobre, como la cuenca del Río de la Plata, las lagunas costeras y los tramos inferiores de numerosos ríos sudamericanos.

### Agosto: Luna del Espinillo

El espinillo (*Vachellia caven*) florece durante este período, cubriendo extensas áreas de color amarillo y anunciando la proximidad de la primavera.

Presente en gran parte del paisaje rioplatense y chaqueño, constituye una de las especies vegetales más características de la región. Crece en amplias zonas de Argentina, Uruguay, Chile, Paraguay y Bolivia.

### Setiembre: Luna del Cóndor

El cóndor andino (*Vultur gryphus*) está estrechamente vinculado a numerosas tradiciones culturales de los pueblos andinos y representa uno de los símbolos más reconocidos de la cordillera.

Se distribuye a lo largo del oeste de Sudamérica, siguiendo la cordillera de los Andes desde Venezuela hasta Tierra del Fuego. Durante esta época se inicia el ciclo reproductivo con la puesta de huevos.

### Octubre: Luna del Ceibo

El ceibo (*Erythrina crista-galli*) es uno de los árboles más emblemáticos de Sudamérica y constituye la flor nacional de Argentina y Uruguay.

Se distribuye por el noreste y centro-este de Argentina, el este de Bolivia, el sur de Brasil, gran parte de Paraguay y casi todo Uruguay. Durante este período su intensa floración aporta color a riberas, humedales y espacios urbanos.

### Noviembre: Luna del Surubí

Los surubíes (*Pseudoplatystoma* spp.) son algunos de los peces más emblemáticos de las cuencas de los ríos Paraná, Paraguay y del Plata.

Durante esta época se desarrolla su ciclo reproductivo y ocurre el desove, proceso fundamental para la continuidad de las poblaciones y para el equilibrio de los ecosistemas fluviales sudamericanos.

### Diciembre: Luna de la Vicuña

La vicuña (*Vicugna vicugna*) es uno de los camélidos más característicos de los Andes y habita en Perú, Bolivia, Chile y Argentina, además de una pequeña población introducida en Ecuador.

Durante este período desarrolla una intensa actividad en los altiplanos andinos. Su presencia amplía la representación geográfica del calendario hacia las montañas y mesetas de gran altitud del continente.

### La decimotercera Luna: la Luna Azul

El calendario incorpora deliberadamente una decimotercera denominación: la Luna Azul. No se trata de una decimotercera especie ni de una extensión artificial de los doce meses, sino de una referencia a la propia dinámica astronómica del ciclo lunar.

La duración del mes sinódico (aproximadamente 29,53 días) no coincide exactamente con la duración de los meses del calendario gregoriano. Como consecuencia, determinados años presentan trece Lunas llenas en lugar de doce. La denominada Luna Azul constituye así una oportunidad para recordar que los calendarios humanos son construcciones convencionales que intentan ordenar ciclos naturales que no siempre encajan exactamente en nuestras divisiones temporales.

En esta propuesta, la Luna Azul adquiere además un valor simbólico: es la Luna que queda fuera del orden de los doce meses, la excepción que confirma la naturaleza dinámica del cielo y la diferencia entre el tiempo astronómico y el tiempo civil.

## 5. Discusión

La adaptación de la nomenclatura lunar al contexto del Cono Sur permite una mayor coherencia entre lenguaje y entorno natural. Esta propuesta no solo posee valor simbólico, sino también educativo, al facilitar la enseñanza de procesos ecológicos locales (Toledo & Barrera-Bassols, 2008).

Asimismo, promueve la valorización de la biodiversidad y refuerza la identidad cultural regional.

## 6. Conclusión

La nomenclatura tradicional de las lunas llenas responde a una realidad ecológica específica del hemisferio norte. Su adaptación al Cono Sur sudamericano resulta necesaria para lograr mayor pertinencia cultural y ambiental.

La propuesta presentada constituye un aporte inicial hacia el desarrollo de una etnoastronomía regional.

## Una propuesta, no una imposición

La SAAD desea subrayar que esta iniciativa no pretende establecer una nueva nomenclatura astronómica oficial.

Las fases de la Luna poseen denominaciones astronómicas precisas y universales (Luna nueva, cuarto creciente, Luna llena y cuarto menguante) y esas denominaciones no son objeto de modificación.

La propuesta se sitúa en otro plano: el de la divulgación científica, la educación, la cultura y la construcción de referencias territoriales. Por ello hablamos deliberadamente de una propuesta.

## Astronomía y territorio

La observación del cielo nunca ocurre completamente separada del lugar desde donde se observa.

Un observador situado en Uruguay contempla la misma Luna que otro situado en México, Chile, Perú, Brasil o Japón. Sin embargo, cada territorio posee una relación particular con su paisaje, sus ciclos naturales, sus especies, sus pueblos y sus tradiciones.

La propuesta de un Calendario Lunar Sudamericano intenta recuperar esa dimensión territorial.

Así como las constelaciones, los nombres de estrellas y los relatos celestes han sido construidos por diferentes culturas a lo largo de la historia, también es posible desarrollar nuevas formas contemporáneas de apropiación cultural del cielo desde una perspectiva sudamericana, sin desconocer las tradiciones preexistentes.

## Una herramienta para la educación científica

El calendario puede convertirse, además, en un recurso educativo interdisciplinario. Cada Luna puede constituir el punto de partida para estudiar:

- astronomía y fases lunares;
- biodiversidad sudamericana;
- zoología y botánica;
- geografía física;
- ecosistemas y humedales;
- ciclos estacionales del hemisferio sur;
- pueblos y culturas originarias;
- lenguas americanas;
- conservación de especies;
- cambio ambiental;
- historia natural del continente.

De esta manera, mirar la Luna podría conducir a mirar nuevamente la Tierra.

## Una propuesta abierta a América del Sur

La SAAD entiende que un verdadero Calendario Lunar Sudamericano debería trascender las fronteras nacionales.

Por ello, la selección inicial no responde exclusivamente a especies presentes en Uruguay. El objetivo es construir una representación continental, incorporando especies y referencias naturales reconocibles en diferentes regiones de América del Sur.

## Hacia una conversación continental sobre el cielo

La Sociedad Amigos de la Astronomía de Dolores entiende la divulgación científica como una herramienta para acercar el conocimiento a la sociedad, pero también como una oportunidad para establecer puentes entre ciencia, territorio y cultura.

Por esa razón, presentamos esta propuesta a la comunidad como una pregunta abierta:

> ¿Podemos construir una manera sudamericana de nombrar culturalmente nuestras lunas sin modificar la ciencia astronómica, pero enriqueciendo nuestra relación con el cielo?

Creemos que la respuesta merece ser discutida colectivamente.

La Luna pertenece a toda la humanidad. Pero cada sociedad puede encontrar en ella una manera particular de reconocerse.

Con ese espíritu, ponemos a consideración de la comunidad académica el Calendario Lunar Sudamericano.

## Referencias

*Normas APA, 7.ª edición.*

- Aveni, A. F. (2001). *Skywatchers*. University of Texas Press.
- National Geographic Society. (2020). *Full moon names and their meanings*. https://www.nationalgeographic.com
- National Aeronautics and Space Administration (NASA). (2023). *What is a blue moon?* https://www.nasa.gov
- Toledo, V. M., & Barrera-Bassols, N. (2008). *La memoria biocultural: La importancia ecológica de las sabidurías tradicionales*. Icaria Editorial.

## Autoría

**Propuesta original:** Freddy Planchón.

**Grupo de discusión y debate:** Prof. Gary Agustín Erramuspe, Rubén Horacio Ruiz, Carlos A. Planchón, Prof. Alejandra Banchero y Marcelo Möller Melo.

Sociedad Amigos de la Astronomía de Dolores (SAAD). Dolores, Soriano, Uruguay, 2026.`;

export const initialProjects = [
  {
    title: 'Paseo Solar del Uruguay',
    slug: 'paseo-solar-del-uruguay',
    summary:
      'El Paseo Solar del Uruguay es una iniciativa nacional de divulgación científica, educación, cultura y turismo astronómico, impulsada por la Sociedad Amigos de la Astronomía de Dolores, que transforma el territorio uruguayo en una representación a escala del Sistema Solar. A través de la participación de municipios, instituciones educativas, artistas y comunidades, propone un recorrido que conecta Dolores con Laguna Merín y permite comprender, desde una experiencia territorial, las dimensiones de nuestro vecindario cósmico.',
    body: paseoSolar,
  },
  {
    title: 'Laboratorio y Observatorio de Astronomía del Liceo Dr. Roberto Taruselli',
    slug: 'laboratorio-y-observatorio-liceo-taruselli',
    summary:
      'El Observatorio de Astronomía del Liceo Dr. Roberto Taruselli de Dolores impulsa la creación de un espacio destinado a funcionar simultáneamente como "Laboratorio de Astronomía y Observatorio Astronómico", aprovechando las instalaciones existentes en uno de los salones del centro educativo.',
    body: laboratorio,
    // El documento lo da como "en vías de desarrollo": falta el resto del proyecto.
    pending: true,
  },
  {
    title: 'Nomenclatura Sudamericana de Lunas Llenas',
    slug: 'nomenclatura-sudamericana-de-lunas-llenas',
    summary:
      'Tras un proceso de varios meses, iniciado en abril de 2026, la Sociedad Amigos de la Astronomía de Dolores (SAAD) divulga la versión del primer Calendario Lunar Sudamericano, basado en nombres inspirados en la fauna y la flora características de nuestro continente.',
    body: lunas,
  },
];

export const initialLinks = [
  {
    group: 'Proyectos asociados',
    label: 'BOCOSUR: red de observación de bólidos del Cono Sur',
    url: 'http://bolidos.astronomia.edu.uy/',
    description: 'Departamento de Astronomía, Facultad de Ciencias (Universidad de la República). Dolores es la Estación 7 de la red.',
  },
  {
    group: 'Entidades relacionadas',
    label: 'Instituto de Astrofísica de Canarias (IAC)',
    url: 'https://www.iac.es/es',
    description: '',
  },
];

/**
 * Fotos iniciales de la galería (chat de WhatsApp con Freddy Planchon, diciembre de 2026). Los archivos están en
 * server/seed-media/gallery: <file>.webp (hasta 1600 px) y <file>.thumb.webp (800 px).
 * Pendientes: la 2023-eclipse (no se ve el eclipse: confirmar que es esa actividad) y la festejo-150 (sin descripción).
 */
export const initialGallery = [
  {
    file: '2018-hourcade',
    width: 1600,
    height: 1200,
    date: '2018-01-27',
    caption: 'Conferencia sobre ovnis del investigador Milton Hourcade.',
    alt: 'Grupo de personas de pie frente al cartel de la SAAD y las banderas; en el centro, un hombre sostiene un diploma.',
    pending: false,
  },
  {
    file: '2019-celestron-114',
    width: 1600,
    height: 1200,
    date: '2019-02-23',
    caption: 'Primera luz del telescopio Celestron 114.',
    alt: 'Grupo de adultos y niños de noche, al aire libre, junto a un telescopio.',
    pending: false,
  },
  {
    file: '2020-tancredi',
    width: 1600,
    height: 1066,
    date: '2020-08-20',
    caption:
      'Salón de Actos del Liceo Taruselli, conferencia pública del licenciado Gonzalo Tancredi. Neville Charbonnier asume como presidente de la Sociedad Amigos de la Astronomía de Dolores.',
    alt: 'Grupo de personas con tapabocas en un escenario, frente a una pantalla de proyección.',
    pending: false,
  },
  {
    file: '2021-bolidos',
    width: 960,
    height: 540,
    date: '2021-10-01',
    caption: 'Instalación de una estación del Proyecto Bólidos del ConoSur en la azotea del Liceo Taruselli.',
    alt: 'Dos hombres nivelan una cámara de vigilancia del cielo en una azotea, con la ciudad de fondo.',
    pending: false,
  },
  {
    file: '2023-eclipse',
    width: 1024,
    height: 699,
    date: '2023-10-14',
    caption: 'Observación de un eclipse parcial de Sol.',
    alt: 'Cuatro personas sonrientes junto al cartel de la SAAD, en un jardín con flores, de día.',
    pending: true,
  },
  {
    file: '2023-luna',
    width: 1024,
    height: 768,
    date: '2023-10-27',
    caption: 'Observación de la Luna junto al Observatorio de Astronomía del Liceo Taruselli.',
    alt: 'Grupo de personas en un campo al atardecer junto a un telescopio, con la Luna en el cielo.',
    pending: false,
  },
  {
    file: '2026-paseo-solar',
    width: 1200,
    height: 1600,
    date: '2026-08-04',
    caption:
      'Rambla El Prado: alumnos de Arte y Diseño del Taruselli, docentes y miembros de la Sociedad Amigos de la Astronomía de Dolores durante la confección del Paseo Solar del Uruguay, área Dolores.',
    alt: 'Grupo numeroso de estudiantes y adultos en un sendero de un parque, con árboles sin hojas.',
    pending: false,
  },
  {
    file: 'festejo-150',
    width: 1600,
    height: 1066,
    date: null,
    caption: 'Festejo de los 150 años, con alumnos y docentes.',
    alt: 'Grupo numeroso de jóvenes y adultos en un salón, frente a globos dorados con el número 150.',
    pending: true,
  },
];
