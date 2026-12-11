import type { Metadata } from "next";
import LegalPageShell from "@/components/LegalPageShell";
import { OWNER_ADDRESS, OWNER_EMAIL, OWNER_NAME, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Cookies | Descanso Prenatal",
  description:
    "Información clara sobre las cookies técnicas, preferencias de tienda Amazon y cookies publicitarias de Google AdSense en Descanso Prenatal.",
  alternates: { canonical: `${SITE_URL}/politica-de-cookies/` },
};

export default function CookiesPolicyPage() {
  return (
    <LegalPageShell title="Política de Cookies" breadcrumb="Política de Cookies">
      <p>
        <strong>{SITE_NAME}</strong> ({SITE_URL}), titularidad de <strong>{OWNER_NAME}</strong>,
        domiciliado en <strong>{OWNER_ADDRESS}</strong> (<a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>),
        utiliza cookies y almacenamiento local del navegador para ofrecer una navegación rápida y
        mantener este portal gratuito.
      </p>

      <h2>Tipos de cookies y almacenamiento empleados</h2>
      <ul>
        <li>
          <strong>Técnicas y de preferencia (almacenamiento local):</strong> recuerdan tu sesión del
          asistente de chat online (<code>dp_chat_*_v1</code>) para conservar el historial de tu
          consulta en el mismo navegador.
        </li>
        <li>
          <strong>Publicidad (Google AdSense):</strong> Google utiliza cookies para servir anuncios
          automáticos adaptados o contextuales y limitar la frecuencia de repetición.
        </li>
        <li>
          <strong>Afiliación (Amazon):</strong> al salir hacia <code>amazon.es</code> (etiqueta{" "}
          <code>charlielingan-21</code>) o <code>amazon.com</code> (etiqueta{" "}
          <code>charlielingan-20</code>), Amazon establece sus propias cookies de atribución.
        </li>
      </ul>

      <h2>Cómo desactivar o eliminar cookies</h2>
      <p>
        Puedes permitir, bloquear o eliminar las cookies instaladas en tu dispositivo mediante la
        configuración de privacidad de tu navegador (Chrome, Safari, Firefox o Edge). Ten en cuenta
        que bloquear el almacenamiento local puede reiniciar el historial del chat en cada visita.
      </p>
    </LegalPageShell>
  );
}
