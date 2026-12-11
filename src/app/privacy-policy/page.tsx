import type { Metadata } from "next";
import LegalPageShell from "@/components/LegalPageShell";
import { OWNER_ADDRESS, OWNER_EMAIL, OWNER_NAME, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Privacidad | Descanso Prenatal",
  description:
    "Política de privacidad de Descanso Prenatal: responsable del tratamiento, cookies de Google AdSense, enlaces de Amazon Afiliados y chat online.",
  alternates: { canonical: `${SITE_URL}/privacy-policy/` },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPageShell title="Política de Privacidad" breadcrumb="Política de Privacidad">
      <h2>1. Titularidad y responsable del tratamiento</h2>
      <p>
        El sitio web <strong>{SITE_URL}</strong> ({SITE_NAME}) pertenece a{" "}
        <strong>{OWNER_NAME}</strong>, domiciliado en <strong>{OWNER_ADDRESS}</strong>, con correo
        electrónico de contacto{" "}
        <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.
      </p>

      <h2>2. Datos que recopilamos</h2>
      <p>
        En {SITE_NAME} no exigimos registro de usuario para leer nuestras guías ni utilizar nuestras
        calculadoras interactivas. Los datos que pueden procesarse se limitan a:
      </p>
      <ul>
        <li>
          <strong>Consultas al asistente de chat online:</strong> si utilizas voluntariamente el
          widget de chat, los mensajes que escribes, la URL visitada y un identificador anónimo de
          sesión se almacenan en nuestra infraestructura en Supabase para generar respuestas útiles
          y mejorar la calidad editorial del sitio. Te recomendamos no introducir datos médicos
          identificativos ni documentos personales en el chat.
        </li>
        <li>
          <strong>Comunicaciones por correo electrónico:</strong> si escribes a{" "}
          <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>, trataremos tu dirección y el
          contenido de tu consulta únicamente para responderte.
        </li>
        <li>
          <strong>Datos técnicos y cookies de terceros:</strong> dirección IP anonimizada, tipo de
          navegador y cookies empleadas por Google AdSense para mostrar publicidad relevante.
        </li>
      </ul>

      <h2>3. Publicidad (Google AdSense) y Afiliados de Amazon</h2>
      <p>
        Este sitio utiliza <strong>Google AdSense</strong> para financiar la producción gratuita de
        guías. Terceros proveedores, incluido Google, utilizan cookies para mostrar anuncios basados
        en visitas previas. Puedes gestionar tus preferencias en la configuración de anuncios de
        Google.
      </p>
      <p>
        Asimismo, participamos en el Programa de Afiliados de Amazon (identificadores{" "}
        <code>charlielingan-21</code> para Amazon España y <code>charlielingan-20</code> para
        Amazon Estados Unidos y Latinoamérica). Al hacer clic en un enlace hacia Amazon, dicha
        plataforma aplica su propia política de privacidad y cookies.
      </p>

      <h2>4. Derechos de los usuarios</h2>
      <p>
        Puedes solicitar en cualquier momento el acceso, rectificación, supresión u oposición al
        tratamiento de tus datos personales escribiendo a{" "}
        <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a> con el asunto «Privacidad
        DescansoPrenatal.com».
      </p>
    </LegalPageShell>
  );
}
