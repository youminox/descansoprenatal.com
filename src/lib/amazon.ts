export const AMAZON_TAG_US = "charlielingan-20";
export const AMAZON_TAG_ES = "charlielingan-21";

export type AmazonStoreRegion = "ES" | "US";

export interface AmazonProductRecommendation {
  id: string;
  asinES?: string;
  badge: string;
  title: string;
  subtitle: string;
  features: string[];
  categoryType: "pillow" | "nursing" | "pregnancy" | "bag" | "baby-sleep" | "stroller";
  queryUS: string;
  queryES: string;
  ctaLabel: string;
}

/**
 * Generates an official Amazon Affiliate search link with automatic geolocation store support:
 * - Spain / Europe (ES): amazon.es with tag=charlielingan-21
 * - USA & Latin America (US): amazon.com with tag=charlielingan-20
 */
export function buildAmazonSearchUrl(
  queryES: string,
  queryUS: string,
  region: AmazonStoreRegion
): string {
  if (region === "ES") {
    return `https://www.amazon.es/s?k=${encodeURIComponent(queryES)}&tag=${AMAZON_TAG_ES}`;
  }
  return `https://www.amazon.com/s?k=${encodeURIComponent(queryUS)}&tag=${AMAZON_TAG_US}`;
}

export function buildAmazonUrl(
  product: AmazonProductRecommendation,
  region: AmazonStoreRegion
): string {
  return buildAmazonSearchUrl(product.queryES, product.queryUS, region);
}

export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") {
    return "ES";
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      lang === "es-es" ||
      tz.startsWith("Europe/")
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "ES";
  }
}

// ============================================================================
// CURATED MATERNITY & BABY CATALOG (NO PRICES, NO RATINGS, NO INVENTED ASINS)
// ============================================================================

export const MATERNITY_CATALOG: Record<string, AmazonProductRecommendation> = {
  PILLOW_U: {
    id: "almohada-u-cuerpo-completo",
    badge: "Soporte integral 360°",
    title: "Almohada de Embarazo en Forma de U (Cuerpo Completo)",
    subtitle:
      "Acompaña espalda, barriga y rodillas al mismo tiempo para cambiar de lado sin mover el cojín.",
    features: [
      "Funda desenfundable lavable a máquina en algodón o terciopelo suave",
      "Relleno de microfibra ajustable con cremallera interior",
      "Útil también como soporte envolvente durante la lactancia",
    ],
    categoryType: "pillow",
    queryES: "almohada embarazo forma U funda algodon lavable",
    queryUS: "U shaped pregnancy pillow washable cotton cover",
    ctaLabel: "Ver opciones en Amazon",
  },
  PILLOW_C: {
    id: "almohada-c-ergonomica",
    badge: "Ideal para camas medianas",
    title: "Almohada Prenatal en Forma de C",
    subtitle:
      "Libera espacio en la cama compartida mientras sostiene cabeza, abdomen y piernas alineadas.",
    features: [
      "Diseño curvo ergonómico pensado para dormir sobre el lado izquierdo",
      "Alivia la tensión lumbar y la presión en caderas en el 2.º y 3.er trimestre",
      "Ocupa menos ancho de colchón que un modelo en U",
    ],
    categoryType: "pillow",
    queryES: "almohada embarazada forma C ergonomica",
    queryUS: "C shaped maternity body pillow pregnancy",
    ctaLabel: "Ver opciones en Amazon",
  },
  PILLOW_WEDGE: {
    id: "cuna-abdominal-compacta",
    badge: "Compacta y portátil",
    title: "Cuña Abdominal de Espuma Viscoelástica",
    subtitle:
      "Soporte puntual debajo de la barriga o en la zona lumbar, fácil de llevar de viaje.",
    features: [
      "Espuma de memoria de soporte firme que no se aplasta durante la noche",
      "Tamaño compacto ideal para camas estrechas o siestas en el sofá",
      "Funda transpirable con cremallera para lavado rápido",
    ],
    categoryType: "pillow",
    queryES: "almohada cuna embarazo barriga viscoelastica",
    queryUS: "pregnancy wedge pillow memory foam belly support",
    ctaLabel: "Ver opciones en Amazon",
  },
  NURSING_PUMP: {
    id: "extractor-leche-electrico",
    badge: "Regreso al trabajo",
    title: "Extractor de Leche Eléctrico Doble o Manos Libres",
    subtitle:
      "Pensado para crear banco de leche en casa o extraer con discreción durante la jornada laboral.",
    features: [
      "Modos de estimulación y extracción con niveles graduables",
      "Copa de silicona suave libre de BPA y fácil de esterilizar",
      "Batería recargable USB para usar sin depender de enchufes",
    ],
    categoryType: "nursing",
    queryES: "extractor de leche electrico doble manos libres",
    queryUS: "wearable double electric breast pump BPA free",
    ctaLabel: "Ver extractores en Amazon",
  },
  NURSING_PILLOW: {
    id: "cojin-lactancia-ergonomico",
    badge: "Postura sin tensión",
    title: "Cojín de Lactancia Firme con Funda de Algodón",
    subtitle:
      "Eleva al bebé a la altura del pecho evitando sobrecargar cuello, hombros y muñecas.",
    features: [
      "Relleno de alta densidad que mantiene al recién nacido estable",
      "Funda 100% algodón extraíble para lavados frecuentes",
      "Aprovechable en el posparto y durante el tiempo boca abajo del bebé",
    ],
    categoryType: "nursing",
    queryES: "cojin de lactancia ergonomico funda algodon",
    queryUS: "ergonomic nursing pillow removable cotton cover",
    ctaLabel: "Ver cojines en Amazon",
  },
  MILK_BAGS: {
    id: "bolsas-almacenamiento-leche",
    badge: "Banco de leche seguro",
    title: "Bolsas Esterilizadas para Conservar Leche Materna",
    subtitle:
      "Cierre doble hermético y escala graduada para congelar tomas en porciones exactas.",
    features: [
      "Preesterilizadas y libres de BPA, listas para refrigerar o congelar",
      "Etiqueta integrada para anotar fecha, hora y volumen",
      "Base estable o formato plano que optimiza espacio en el congelador",
    ],
    categoryType: "nursing",
    queryES: "bolsas almacenamiento leche materna cierre doble",
    queryUS: "breast milk storage bags double zipper BPA free",
    ctaLabel: "Ver bolsas en Amazon",
  },
  PREGNANCY_BELT: {
    id: "faja-prenatal-soporte",
    badge: "Alivio lumbar y pélvico",
    title: "Faja Prenatal de Soporte Abdominal Ajustable",
    subtitle:
      "Distribuye el peso del abdomen al caminar o pasar varias horas de pie.",
    features: [
      "Tejido elástico transpirable con velcro adaptable mes a mes",
      "Reduce la sensación de tirantez en el ligamento redondo y la espalda baja",
      "Diseño discreto que se acomoda bajo la ropa diaria",
    ],
    categoryType: "pregnancy",
    queryES: "faja embarazo soporte lumbar abdominal transpirable",
    queryUS: "maternity belly support band breathable",
    ctaLabel: "Ver fajas en Amazon",
  },
  BIRTH_BALL: {
    id: "pelota-parto-antirreventon",
    badge: "Preparación al parto",
    title: "Pelota de Parto y Pilates Antirreventón (65 cm)",
    subtitle:
      "Ayuda a movilizar la pelvis en el tercer trimestre y aliviar molestias lumbares sentada.",
    features: [
      "Material PVC grueso antideslizante y libre de ftalatos",
      "Incluye inflador manual y tapones de repuesto",
      "Útil para ejercicios suaves prenatales y calmar al bebé en brazos",
    ],
    categoryType: "pregnancy",
    queryES: "pelota pilates embarazo parto 65 cm antirreventon",
    queryUS: "birthing ball pregnancy exercise ball anti burst",
    ctaLabel: "Ver pelotas en Amazon",
  },
  HOSPITAL_BAG: {
    id: "bolso-maternal-organizador",
    badge: "Listo para la clínica",
    title: "Mochila o Bolso Maternal con Cambiador y Bolsillos Térmicos",
    subtitle:
      "Organiza la ropa del bebé, documentación y básicos de parto en compartimentos accesibles.",
    features: [
      "Interior amplio con separadores impermeables y bolsillos isotérmicos",
      "Correas acolchadas y enganches universales para cochecito",
      "Tejido exterior resistente al agua y fácil de limpiar",
    ],
    categoryType: "bag",
    queryES: "mochila maternal hospital cambiador impermeable",
    queryUS: "diaper bag backpack hospital maternity changing pad",
    ctaLabel: "Ver bolsos en Amazon",
  },
  COLECHO_CRIB: {
    id: "cuna-colecho-regulable",
    badge: "Descanso nocturno seguro",
    title: "Cuna de Colecho con Laterales de Malla Transpirable",
    subtitle:
      "Facilita las tomas nocturnas manteniendo al bebé en su propia superficie firme y segura.",
    features: [
      "Altura regulable con correas de anclaje a la cama principal",
      "Laterales en malla ventilada para visibilidad constante",
      "Colchón firme y plano acorde con pautas de sueño seguro",
    ],
    categoryType: "baby-sleep",
    queryES: "cuna colecho regulable malla transpirable bebe",
    queryUS: "bedside bassinet sleeper breathable mesh adjustable",
    ctaLabel: "Ver cunas en Amazon",
  },
  BABY_MONITOR: {
    id: "vigilabebes-video-sin-wifi",
    badge: "Tranquilidad sin cortes",
    title: "Monitor Vigilabebés con Pantalla y Visión Nocturna",
    subtitle:
      "Supervisa siestas y noches con conexión privada estable y sensor de temperatura ambiente.",
    features: [
      "Conexión directa FHSS sin depender del Wi-Fi doméstico",
      "Visión nocturna infrarroja nítida y audio bidireccional",
      "Modo VOX que activa la pantalla al detectar sonido",
    ],
    categoryType: "baby-sleep",
    queryES: "vigilabebes camara pantalla sin wifi vision nocturna",
    queryUS: "video baby monitor no wifi night vision temperature",
    ctaLabel: "Ver monitores en Amazon",
  },
  SLEEP_SACK: {
    id: "saco-dormir-bebe-algodon",
    badge: "Alternativa segura a mantas",
    title: "Saco de Dormir para Bebé en Algodón (TOG 0.5 / 1.0 / 2.5)",
    subtitle:
      "Mantiene una temperatura estable toda la noche sin mantas sueltas en la cuna.",
    features: [
      "Cremallera bidireccional para cambios de pañal nocturnos rápidos",
      "Diseño amplio en caderas que respeta la posición natural de las piernas",
      "Algodón orgánico suave y transpirable",
    ],
    categoryType: "baby-sleep",
    queryES: "saco de dormir bebe algodon TOG cremallera doble",
    queryUS: "baby sleep sack cotton wearable blanket two way zipper",
    ctaLabel: "Ver sacos en Amazon",
  },
  BABY_CARRIER: {
    id: "mochila-portabebes-ergonomica",
    badge: "Porteo ergonómico en M",
    title: "Mochila Portabebés Ergonómica Ajustable",
    subtitle:
      "Permite llevar al recién nacido cerca con manos libres y soporte lumbar para los padres.",
    features: [
      "Asiento adaptable que respeta la postura ergonómica en M",
      "Cinturón lumbar acolchado y tirantes cruzables",
      "Tejido transpirable apto para paseos largos y clima cálido",
    ],
    categoryType: "stroller",
    queryES: "mochila portabebes ergonomica recien nacido transpirable",
    queryUS: "ergonomic baby carrier newborn lumbar support breathable",
    ctaLabel: "Ver portabebés en Amazon",
  },
};

export function getContextualRecommendations(
  category: string,
  cluster?: string
): AmazonProductRecommendation[] {
  const key = (cluster || category || "").toLowerCase();
  if (key.includes("lactan") || key.includes("extractor")) {
    return [
      MATERNITY_CATALOG.NURSING_PUMP,
      MATERNITY_CATALOG.NURSING_PILLOW,
      MATERNITY_CATALOG.MILK_BAGS,
    ];
  }
  if (key.includes("bebe") || key.includes("sueno-bebe") || key.includes("colecho")) {
    return [
      MATERNITY_CATALOG.COLECHO_CRIB,
      MATERNITY_CATALOG.BABY_MONITOR,
      MATERNITY_CATALOG.SLEEP_SACK,
    ];
  }
  if (key.includes("paseo")) {
    return [
      MATERNITY_CATALOG.BABY_CARRIER,
      MATERNITY_CATALOG.HOSPITAL_BAG,
      MATERNITY_CATALOG.SLEEP_SACK,
    ];
  }
  if (key.includes("parto") || key.includes("postparto") || key.includes("bolso")) {
    return [
      MATERNITY_CATALOG.HOSPITAL_BAG,
      MATERNITY_CATALOG.BIRTH_BALL,
      MATERNITY_CATALOG.NURSING_PILLOW,
    ];
  }
  if (key.includes("descanso-prenatal")) {
    return [
      MATERNITY_CATALOG.PILLOW_U,
      MATERNITY_CATALOG.NURSING_PUMP,
      MATERNITY_CATALOG.HOSPITAL_BAG,
    ];
  }
  if (key.includes("embarazo")) {
    return [
      MATERNITY_CATALOG.PILLOW_C,
      MATERNITY_CATALOG.PREGNANCY_BELT,
      MATERNITY_CATALOG.BIRTH_BALL,
    ];
  }
  // Default (almohadas, consejos, cuidado, beneficios, curiosidades, resenas)
  return [
    MATERNITY_CATALOG.PILLOW_U,
    MATERNITY_CATALOG.PILLOW_C,
    MATERNITY_CATALOG.PILLOW_WEDGE,
  ];
}
