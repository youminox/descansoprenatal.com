import type { Metadata } from "next";
import Link from "next/link";
import LegalPageShell from "@/components/LegalPageShell";
import { AUTHOR_NAME, AUTHOR_URL, OWNER_ADDRESS, OWNER_EMAIL, OWNER_NAME, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sobre Nosotros y Metodología Editorial | Descanso Prenatal",
  description:
    "Conoce quién está detrás de Descanso Prenatal, cómo verificamos nuestras guías de descanso, licencias de maternidad y comparativas de productos.",
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function AboutPage() {
  return (
    <LegalPageShell title="Sobre Nosotros y Metodología Editorial" breadcrumb="Sobre Nosotros">
      <p>
        <strong>{SITE_NAME}</strong> nació con una misión práctica: ayudar a futuras madres y
        familias hispanohablantes a descansar mejor durante el embarazo, entender sin burocracia
        cómo funciona el descanso prenatal y postnatal en su país, y elegir productos maternales
        útiles sin perder tiempo ni dinero.
      </p>

      <h2>Titularidad y coordinación</h2>
      <p>
        El proyecto pertenece a <strong>{OWNER_NAME}</strong>, con domicilio en{" "}
        <strong>{OWNER_ADDRESS}</strong> y contacto oficial en{" "}
        <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>. La dirección editorial está coordinada
        por{" "}
        <Link href={AUTHOR_URL}>{AUTHOR_NAME}</Link>.
      </p>

      <h2>Cómo elaboramos y verificamos cada guía</h2>
      <ul>
        <li>
          <strong>Guías laborales de descanso prenatal y subsidios:</strong> contrastamos cada
          plazo y requisito directamente contra portales gubernamentales y códigos laborales
          oficiales (gob.pe / EsSalud, ChileAtiende / Dirección del Trabajo, Mintrabajo Colombia,
          IMSS México, Seguridad Social de España, ANSES Argentina y GOB.EC / IESS), enlazando
          siempre la fuente primaria al final del artículo.
        </li>
        <li>
          <strong>Guías de sueño, embarazo, lactancia y cuidados del bebé:</strong> nos apoyamos en
          recomendaciones públicas de organismos de referencia como la Organización Mundial de la
          Salud (OMS) y guías clínicas de obstetricia y pediatría, dejando claro que ningún texto
          sustituye el control prenatal individualizado.
        </li>
        <li>
          <strong>Comparativas y reseñas comerciales:</strong> evaluamos ergonomía, tipo de relleno,
          transpirabilidad, facilidad de lavado y compatibilidad real con cada trimestre o tamaño de
          cama. No inventamos precios ni calificaciones y separamos con claridad las ventajas y
          limitaciones de cada modelo.
        </li>
      </ul>

      <h2>Política de correcciones</h2>
      <p>
        Las leyes laborales y las recomendaciones sanitarias evolucionan. Si identificas un dato que
        requiere actualización, escríbenos a <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a> y
        revisaremos el artículo indicando la fecha de modificación visible.
      </p>
    </LegalPageShell>
  );
}
