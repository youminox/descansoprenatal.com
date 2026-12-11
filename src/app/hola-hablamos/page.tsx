import type { Metadata } from "next";
import Link from "next/link";
import LegalPageShell from "@/components/LegalPageShell";
import OpenChatButton from "@/components/OpenChatButton";
import { OWNER_ADDRESS, OWNER_EMAIL, OWNER_NAME, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contacto — ¡Hola! ¿Hablamos? | Descanso Prenatal",
  description:
    "Contacta con el equipo editorial de Descanso Prenatal para correcciones, sugerencias de guías o consultas institucionales.",
  alternates: { canonical: `${SITE_URL}/hola-hablamos/` },
};

export default function ContactoPage() {
  return (
    <LegalPageShell title="Contacto — ¡Hola! ¿Hablamos?" breadcrumb="Contacto">
      <p>
        Gracias por visitar <strong>{SITE_NAME}</strong>. Si detectas una actualización normativa en
        el descanso prenatal de tu país, quieres sugerir una comparativa de producto o necesitas
        comunicarte por motivos legales o editoriales, puedes escribirnos directamente.
      </p>

      <h2>Canal de contacto directo</h2>
      <ul>
        <li>
          <strong>Titular y coordinación editorial:</strong> {OWNER_NAME}
        </li>
        <li>
          <strong>Ubicación:</strong> {OWNER_ADDRESS}
        </li>
        <li>
          <strong>Correo electrónico:</strong>{" "}
          <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>
        </li>
      </ul>

      <h2>¿Buscas una respuesta rápida sobre guías del sitio?</h2>
      <p>
        Si tienes una duda general sobre qué almohada prenatal elegir, cómo usar nuestras
        calculadoras o en qué categoría encontrar una guía concreta, nuestra asistente online puede
        orientarte al instante en español:
      </p>
      <div className="not-prose my-5 flex flex-wrap gap-3">
        <OpenChatButton label="Abrir chat orientativo" />
        <Link href="/sobre-nosotros/" className="btn-secondary text-sm">
          Conocer nuestra metodología editorial
        </Link>
      </div>

      <blockquote>
        Por seguridad, no podemos atender consultas médicas individuales por correo ni por chat.
        Ante cualquier síntoma de alarma durante el embarazo o posparto, acude de inmediato a tu
        médico obstetra o centro de salud.
      </blockquote>
    </LegalPageShell>
  );
}
