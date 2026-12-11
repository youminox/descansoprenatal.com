import type { Metadata } from "next";
import LegalPageShell from "@/components/LegalPageShell";
import { OWNER_ADDRESS, OWNER_EMAIL, OWNER_NAME, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso Legal | Descanso Prenatal",
  description:
    "Datos identificativos del titular de Descanso Prenatal, propiedad intelectual, limitación de responsabilidad y contacto oficial.",
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <LegalPageShell title="Aviso Legal" breadcrumb="Aviso Legal">
      <h2>Datos identificativos del titular</h2>
      <ul>
        <li>
          <strong>Titular:</strong> {OWNER_NAME}
        </li>
        <li>
          <strong>Domicilio:</strong> {OWNER_ADDRESS}
        </li>
        <li>
          <strong>Correo electrónico:</strong>{" "}
          <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>
        </li>
        <li>
          <strong>Dominio:</strong> {SITE_URL}
        </li>
      </ul>

      <h2>Objeto del sitio web</h2>
      <p>
        {SITE_NAME} es una plataforma editorial independiente dedicada a ofrecer información
        educativa en español sobre descanso durante el embarazo, ergonomía prenatal, licencias de
        maternidad en países hispanohablantes, lactancia, cuidados del bebé y comparativas de
        productos disponibles en Amazon.
      </p>

      <h2>Propiedad intelectual</h2>
      <p>
        Los textos, estructura, diseños, código fuente y gráficos originales publicados en{" "}
        {SITE_NAME} pertenecen a {OWNER_NAME} o cuentan con licencia de uso. Queda prohibida la
        reproducción total o parcial con fines comerciales sin autorización previa por escrito.
      </p>

      <h2>Limitación de responsabilidad</h2>
      <p>
        El titular revisa periódicamente las guías y enlaces oficiales, pero no sustituye el
        criterio de un profesional sanitario ni el asesoramiento jurídico formal. Las normativas
        laborales y los catálogos de terceros (como Amazon) pueden cambiar sin previo aviso.
      </p>
    </LegalPageShell>
  );
}
