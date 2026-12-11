import type { Metadata } from "next";
import LegalPageShell from "@/components/LegalPageShell";
import { OWNER_ADDRESS, OWNER_EMAIL, OWNER_NAME, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso de Afiliados de Amazon | Descanso Prenatal",
  description:
    "Declaración de transparencia sobre nuestra participación en el Programa de Afiliados de Amazon España y Amazon EE. UU./Latinoamérica.",
  alternates: { canonical: `${SITE_URL}/aviso-de-afiliados/` },
};

export default function AffiliateDisclosurePage() {
  return (
    <LegalPageShell title="Aviso de Afiliados de Amazon" breadcrumb="Aviso de Afiliados">
      <p>
        En <strong>{SITE_NAME}</strong> ({SITE_URL}), propiedad de <strong>{OWNER_NAME}</strong>{" "}
        (domiciliado en {OWNER_ADDRESS}, correo <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>),
        creemos en la transparencia total sobre cómo financiamos nuestras guías y calculadoras
        gratuitas.
      </p>

      <h2>Participación en el Programa de Afiliados de Amazon</h2>
      <p>
        <strong>
          En calidad de Afiliado de Amazon, obtenemos ingresos por las compras adscritas que cumplen
          los requisitos aplicables.
        </strong>{" "}
        Los enlaces comerciales incluidos en nuestras comparativas y tarjetas contextuales utilizan
        nuestros identificadores oficiales:
      </p>
      <ul>
        <li>
          <strong>Amazon España (amazon.es):</strong> etiqueta <code>charlielingan-21</code>
        </li>
        <li>
          <strong>Amazon Estados Unidos y Latinoamérica (amazon.com):</strong> etiqueta{" "}
          <code>charlielingan-20</code>
        </li>
      </ul>

      <h2>Independencia editorial</h2>
      <p>
        El uso de enlaces de afiliado <strong>no incrementa el precio</strong> que pagas en Amazon.
        Todas las selecciones de almohadas prenatales, extractores de leche, cunas colecho y
        accesorios de maternidad se basan en criterios prácticos de ergonomía, materiales seguros,
        facilidad de lavado y adecuación a cada etapa. No publicamos precios estáticos ni estrellas
        inventadas para evitar desactualizaciones; consulta siempre las condiciones vigentes
        directamente en Amazon.
      </p>
    </LegalPageShell>
  );
}
