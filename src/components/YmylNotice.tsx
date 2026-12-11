import Link from "next/link";

export default function YmylNotice({ compact = false }: { compact?: boolean }) {
  return (
    <aside
      aria-label="Aviso informativo médico y laboral"
      className={`rounded-2xl border border-[#eadfd6] bg-[#fbf5ee] ${
        compact ? "p-3.5 text-xs" : "p-4 sm:p-5 text-xs sm:text-sm"
      } text-[#5a5562] leading-relaxed`}
    >
      <strong className="text-[#2b2a33]">Aviso informativo:</strong> Este contenido tiene fines
      estrictamente educativos y orientativos; no sustituye la consulta con tu médico obstetra,
      pediatra ni la asesoría laboral o legal oficial de tu país.{" "}
      <Link
        href="/aviso-medico-laboral/"
        className="text-[#b8646a] underline font-medium hover:text-[#2b2a33]"
      >
        Leer aviso médico-laboral completo
      </Link>
      .
    </aside>
  );
}
