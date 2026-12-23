export const SITE_URL = "https://descansoprenatal.com";
export const SITE_NAME = "Descanso Prenatal";
export const SITE_TAGLINE =
  "Guía experta en descanso durante el embarazo, almohadas prenatales, licencias de maternidad y cuidados del bebé.";

export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const OWNER_NAME = "CARLOS EDEN LINGAN BORJA";
export const OWNER_ADDRESS = "Lima, Perú";
export const OWNER_EMAIL = "info@charlielingan.com";
export const AUTHOR_NAME = "Charlie Lingan";
export const AUTHOR_URL = "/author/charlie-lingan/";

export const POSTS_PER_HUB_PAGE = 10;

export interface CategoryMeta {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  intro: string;
  emoji: string;
  accent: "rose" | "sage" | "amber" | "plum";
  isNewSilo?: boolean;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: "descanso-prenatal",
    name: "Descanso Prenatal y Licencias",
    shortName: "Licencias",
    description:
      "Días de descanso prenatal y postnatal, requisitos, trámites y subsidios por maternidad en Perú, Chile, Colombia, México, España, Argentina y Latinoamérica.",
    intro:
      "Conocer exactamente cuántos días de descanso prenatal y postnatal te corresponden, cómo tramitar el subsidio ante la seguridad social y qué protección laboral tienes frente al despido evita errores costosos en las semanas previas al parto. En este hub reunimos guías actualizadas por país con enlaces a organismos oficiales, plazos clave y pasos prácticos tanto para trabajadoras dependientes como independientes.",
    emoji: "📋",
    accent: "plum",
    isNewSilo: true,
  },
  {
    slug: "resenas",
    name: "Comparativas y Reseñas",
    shortName: "Comparativas",
    description:
      "Comparativas honestas de almohadas de embarazo, extractores de leche, fajas prenatales, cunas colecho, monitores y equipamiento para el bebé.",
    intro:
      "Elegir equipamiento maternal y para recién nacidos sin caer en compras impulsivas ahorra dinero y mejora tu descanso diario. Aquí comparamos almohadas ergonómicas, extractores de leche, cojines de lactancia, bolsas maternales, cunas colecho y sistemas de paseo evaluando materiales, ergonomía, facilidad de lavado y perfiles de uso reales, con acceso directo a Amazon España y Amazon EE. UU./Latinoamérica.",
    emoji: "⭐",
    accent: "amber",
    isNewSilo: true,
  },
  {
    slug: "embarazo",
    name: "Embarazo y Semanas",
    shortName: "Embarazo",
    description:
      "Guía semana a semana del embarazo, síntomas frecuentes, nutrición segura, controles prenatales y preparación saludable en cada trimestre.",
    intro:
      "Cada semana de gestación trae cambios físicos, hormonales y hitos en el desarrollo del bebé que conviene entender con información clara y rigurosa. Explora nuestro recorrido de la semana 4 a la 41, junto con guías prácticas sobre síntomas habituales, alimentación segura, ejercicio prenatal y pruebas médicas recomendadas por las principales sociedades de obstetricia.",
    emoji: "🤰",
    accent: "rose",
    isNewSilo: true,
  },
  {
    slug: "tipos-de-almohadas",
    name: "Tipos de Almohadas",
    shortName: "Almohadas",
    description:
      "Almohadas para embarazadas en forma de U, C, J, cuña y cuerpo completo: cómo elegir según tu postura, altura y trimestre.",
    intro:
      "Una almohada prenatal adecuada alinea la columna, descarga la presión sobre las caderas y evita giros involuntarios boca arriba durante el segundo y tercer trimestre. En esta sección analizamos los distintos diseños —en U, en C, en J, cuñas abdominales y rellenos viscoelásticos o de microfibra— para que identifiques la forma que mejor encaja con tu cama y tu modo de dormir.",
    emoji: "🛏️",
    accent: "rose",
  },
  {
    slug: "consejos",
    name: "Consejos de Sueño y Bienestar",
    shortName: "Sueño",
    description:
      "Rutinas nocturnas, higiene del sueño, manejo del insomnio gestacional y estrategias naturales para descansar mejor durante el embarazo.",
    intro:
      "Dormir de corrido durante la gestación suele volverse más difícil conforme avanza el segundo y tercer trimestre debido a la acidez, el peso abdominal y las visitas nocturnas al baño. Reunimos estrategias prácticas de higiene del sueño, posturas de descarga lumbar y hábitos relajantes para recuperar horas de descanso profundo de forma segura.",
    emoji: "🌙",
    accent: "sage",
  },
  {
    slug: "parto",
    name: "Parto y Preparación",
    shortName: "Parto",
    description:
      "Señales de inicio de parto, plan de parto, respiración, analgesia, cesárea planificada y preparación práctica para llegar tranquila al hospital.",
    intro:
      "Llegar informada al momento del nacimiento reduce el estrés y te ayuda a tomar decisiones serenas junto a tu equipo obstétrico. En este espacio repasamos las señales reales de parto, cómo redactar tu plan de parto, qué esperar de la dilatación o una cesárea y qué técnicas no farmacológicas ayudan a sobrellevar las contracciones.",
    emoji: "🏥",
    accent: "plum",
    isNewSilo: true,
  },
  {
    slug: "postparto",
    name: "Postparto y Recuperación",
    shortName: "Postparto",
    description:
      "Cuidados en la cuarentena, recuperación física tras parto vaginal o cesárea, suelo pélvico y bienestar emocional en el puerperio.",
    intro:
      "Las primeras semanas tras el nacimiento exigen tanto cuidado para la madre como para el recién nacido. Aquí abordamos la recuperación del suelo pélvico, los cuidados de la cicatriz, el manejo del cansancio extremo y las señales emocionales que conviene consultar a tiempo con un profesional de la salud.",
    emoji: "🌷",
    accent: "rose",
    isNewSilo: true,
  },
  {
    slug: "lactancia",
    name: "Lactancia Materna",
    shortName: "Lactancia",
    description:
      "Agarre correcto, banco de leche, extracción, crisis de lactancia, compatibilidad con el regreso al trabajo y resolución de molestias frecuentes.",
    intro:
      "Tanto si planeas lactancia materna exclusiva, mixta o extracción diferida al volver al trabajo, contar con guías paso a paso marca la diferencia desde el primer día. Reunimos pautas prácticas sobre postura, conservación segura de la leche, manejo de grietas o congestión y organización del banco de leche.",
    emoji: "🤱",
    accent: "sage",
    isNewSilo: true,
  },
  {
    slug: "bebe",
    name: "Cuidados del Bebé",
    shortName: "Bebé",
    description:
      "Guías prácticas para el primer año del recién nacido: baño, ombligo, alimentación complementaria, hitos motores y seguridad cotidiana.",
    intro:
      "Los primeros doce meses del bebé están llenos de dudas cotidianas sobre higiene, temperatura, alimentación y desarrollo. Encuentra pautas claras y verificadas sobre cuidados del recién nacido, prevención de riesgos en casa y hitos esperables mes a mes, siempre como complemento a los controles con tu pediatra.",
    emoji: "👶",
    accent: "amber",
    isNewSilo: true,
  },
  {
    slug: "curiosidades",
    name: "Curiosidades del Embarazo",
    shortName: "Curiosidades",
    description:
      "Respuestas claras a las dudas más frecuentes sobre posturas, movimientos del bebé en el vientre, descanso y seguridad cotidiana.",
    intro:
      "Desde cómo sentarte sin sobrecargar la zona lumbar hasta qué ocurre cuando el bebé se mueve con fuerza por la noche, en esta sección respondemos con lenguaje directo las preguntas más buscadas por futuras madres y padres durante el embarazo.",
    emoji: "✨",
    accent: "rose",
  },
  {
    slug: "cuidado",
    name: "Cuidado y Mantenimiento",
    shortName: "Mantenimiento",
    description:
      "Cómo lavar, secar, desinfectar y guardar correctamente tu almohada prenatal y sus fundas para alargar su vida útil.",
    intro:
      "Las almohadas prenatales y los cojines de lactancia acumulan sudor, ácaros y humedad si no se limpian con el método correcto según su relleno. Descubre cómo lavar viscoelástica, microfibra y algodón sin deformarlos y cómo almacenarlos para conservar su soporte firme.",
    emoji: "🧺",
    accent: "sage",
  },
  {
    slug: "beneficios",
    name: "Beneficios y Usos",
    shortName: "Beneficios",
    description:
      "Cómo el soporte ergonómico prenatal alivia el dolor de caderas, la lumbalgia, la ciática y mejora la circulación nocturna.",
    intro:
      "Entender cómo actúa el soporte ergonómico sobre la pelvis, la zona lumbar y la vena cava inferior permite aprovechar tu almohada desde el primer trimestre hasta la etapa de lactancia y recuperación posparto.",
    emoji: "💚",
    accent: "sage",
  },
];

export const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.slug, c]));

export const PRIMARY_NAV_ITEMS = [
  { label: "Licencias", href: "/category/descanso-prenatal/" },
  { label: "Comparativas", href: "/category/resenas/" },
  { label: "Embarazo", href: "/category/embarazo/" },
  { label: "Almohadas", href: "/category/tipos-de-almohadas/" },
  { label: "Lactancia", href: "/category/lactancia/" },
  { label: "Herramientas", href: "/herramientas/" },
];

export const LEGAL_LINKS = [
  { label: "Sobre Nosotros", href: "/sobre-nosotros/" },
  { label: "Aviso Médico-Laboral", href: "/aviso-medico-laboral/" },
  { label: "Aviso de Afiliados", href: "/aviso-de-afiliados/" },
  { label: "Política de Privacidad", href: "/privacy-policy/" },
  { label: "Términos y Condiciones", href: "/terminos-y-condiciones/" },
  { label: "Política de Cookies", href: "/politica-de-cookies/" },
  { label: "Aviso Legal", href: "/aviso-legal/" },
  { label: "Contacto", href: "/hola-hablamos/" },
  { label: "Mapa del Sitio", href: "/mapa-del-sitio/" },
];
