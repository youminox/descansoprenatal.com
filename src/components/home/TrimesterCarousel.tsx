import Link from "next/link";

const STAGES = [
  {
    badge: "Semanas 1 a 13",
    title: "Primer trimestre",
    desc: "Fatiga temprana, náuseas, primeros controles prenatales y cómo planificar el aviso laboral en tu país.",
    href: "/category/embarazo/",
    cta: "Ver guías de embarazo",
    bg: "from-[#f7e6e4] to-[#fbf5ee]",
  },
  {
    badge: "Semanas 14 a 27",
    title: "Segundo trimestre",
    desc: "El mejor momento para incorporar almohada ergonómica en C o U, adaptar tu postura y preparar trámites.",
    href: "/category/tipos-de-almohadas/",
    cta: "Elegir almohada prenatal",
    bg: "from-[#ecf3ea] to-[#fbf5ee]",
  },
  {
    badge: "Semanas 28 a 41",
    title: "Tercer trimestre",
    desc: "Inicio del descanso prenatal, bolso maternal, señales de parto y alivio del dolor lumbar y ciática.",
    href: "/category/descanso-prenatal/",
    cta: "Consultar descanso prenatal",
    bg: "from-[#f4ebe0] to-[#f7e6e4]",
  },
  {
    badge: "Meses 0 a 12",
    title: "Postparto y bebé",
    desc: "Recuperación en la cuarentena, lactancia materna, descanso postnatal, colecho seguro y cuidados diarios.",
    href: "/category/postparto/",
    cta: "Ver guías de postparto",
    bg: "from-[#ebe8f3] to-[#fbf5ee]",
  },
];

export default function TrimesterCarousel() {
  return (
    <section aria-label="Etapas del embarazo y postparto" className="py-16 bg-[#fbf5ee]">
      <div className="wrap">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#b8646a] bg-[#f7e6e4] px-3 py-1 rounded-full mb-2">
              Recorrido por etapas
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#2b2a33] m-0">
              ¿En qué trimestre estás hoy?
            </h2>
          </div>
          <Link
            href="/herramientas/calculadora-semanas-de-embarazo/"
            className="text-sm font-semibold text-[#b8646a] hover:underline no-underline"
          >
            Calcular mis semanas exactas →
          </Link>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory">
          {STAGES.map((stage) => (
            <div
              key={stage.title}
              className={`snap-start min-w-[270px] sm:min-w-[290px] flex-1 rounded-3xl border border-[#eadfd6] bg-gradient-to-br ${stage.bg} p-6 flex flex-col justify-between`}
            >
              <div>
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#2b2a33] bg-white/80 px-2.5 py-1 rounded-full mb-3">
                  {stage.badge}
                </span>
                <h3 className="text-xl font-bold text-[#2b2a33] mb-2">{stage.title}</h3>
                <p className="text-sm text-[#5a5562] leading-relaxed mb-5">{stage.desc}</p>
              </div>
              <Link
                href={stage.href}
                className="text-sm font-semibold text-[#b8646a] hover:text-[#2b2a33] no-underline"
              >
                {stage.cta} →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
