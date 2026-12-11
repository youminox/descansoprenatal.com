import type { Metadata } from "next";
import LegalPageShell from "@/components/LegalPageShell";
import { OWNER_ADDRESS, OWNER_EMAIL, OWNER_NAME, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso Informativo Médico y Laboral | Descanso Prenatal",
  description:
    "Alcance educativo de nuestras guías de salud en el embarazo, cuidados del bebé y licencias de maternidad por país.",
  alternates: { canonical: `${SITE_URL}/aviso-medico-laboral/` },
};

export default function MedicalLaborNoticePage() {
  return (
    <LegalPageShell title="Aviso Informativo Médico y Laboral" breadcrumb="Aviso Médico-Laboral">
      <p>
        <strong>{SITE_NAME}</strong> ({SITE_URL}), titularidad de <strong>{OWNER_NAME}</strong>{" "}
        ({OWNER_ADDRESS}, <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>), publica contenido
        estrictamente educativo y de orientación general.
      </p>

      <h2>1. Aviso sobre salud en el embarazo, parto, lactancia y bebé</h2>
      <p>
        La información publicada sobre síntomas del embarazo, posturas para dormir, ejercicio,
        lactancia materna y cuidados del recién nacido <strong>no constituye consejo médico</strong>
        , diagnóstico ni tratamiento. Cada embarazo tiene particularidades clínicas que solo puede
        evaluar tu médico obstetra, matrona o pediatra.
      </p>
      <p>
        Si presentas señales de alarma (sangrado vaginal, pérdida de líquido, disminución marcada de
        los movimientos fetales, fiebre alta, dolor abdominal intenso, hinchazón súbita o dolor de
        cabeza persistente), acude inmediatamente a un servicio de urgencias médicas.
      </p>

      <h2>2. Aviso sobre derechos laborales y licencias de maternidad</h2>
      <p>
        Las guías y calculadoras sobre descanso prenatal, descanso postnatal, subsidios y fuero
        maternal resumen las reglas generales vigentes a la fecha de revisión citada, pero no
        sustituyen asesoría jurídica formal ni sustituyen la verificación ante tu empleador o entidad
        de seguridad social (EsSalud, SUSESO/DT, EPS/Mintrabajo, IMSS, INSS, ANSES o IESS).
        Regímenes especiales (sector público, contratos temporales, trabajadoras independientes o
        convenios colectivos) pueden contemplar plazos o requisitos específicos.
      </p>
    </LegalPageShell>
  );
}
