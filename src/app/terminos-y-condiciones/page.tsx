import type { Metadata } from "next";
import LegalPageShell from "@/components/LegalPageShell";
import { OWNER_ADDRESS, OWNER_EMAIL, OWNER_NAME, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Términos y Condiciones de Uso | Descanso Prenatal",
  description:
    "Condiciones de acceso, uso responsable de calculadoras orientativas, enlaces de afiliados y propiedad intelectual de Descanso Prenatal.",
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TermsPage() {
  return (
    <LegalPageShell title="Términos y Condiciones de Uso" breadcrumb="Términos y Condiciones">
      <p>
        El acceso y navegación en <strong>{SITE_URL}</strong> ({SITE_NAME}), propiedad de{" "}
        <strong>{OWNER_NAME}</strong>, domiciliado en <strong>{OWNER_ADDRESS}</strong> (contacto:{" "}
        <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>), implica la aceptación de estos
        términos de uso.
      </p>

      <h2>1. Naturaleza informativa de contenidos y calculadoras</h2>
      <p>
        Todos los artículos, tablas comparativas, calculadoras de semanas de embarazo, estimadores
        de descanso prenatal y respuestas del asistente virtual tienen un carácter estrictamente
        informativo y orientativo. Nunca constituyen diagnóstico médico, prescripción terapéutica ni
        dictamen jurídico vinculante.
      </p>

      <h2>2. Enlaces externos y programas de afiliación</h2>
      <p>
        El sitio incluye enlaces hacia organismos oficiales gubernamentales y hacia tiendas de
        Amazon (<code>amazon.es</code> y <code>amazon.com</code>). {SITE_NAME} no vende productos
        directamente ni gestiona envíos, devoluciones o garantías; cualquier transacción se rige por
        las condiciones del comercio de destino.
      </p>

      <h2>3. Uso adecuado del sitio</h2>
      <p>
        El usuario se compromete a utilizar la web y el chat online de forma lícita y respetuosa,
        absteniéndose de automatizar consultas abusivas o reproducir sistemáticamente los textos sin
        autorización.
      </p>
    </LegalPageShell>
  );
}
