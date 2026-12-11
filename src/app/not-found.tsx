import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-20 text-center">
      <p className="text-xs font-bold uppercase tracking-wider text-[#b8646a] mb-2">Error 404</p>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-[#2b2a33] mb-4">
        No encontramos la página que buscas
      </h1>
      <p className="text-sm sm:text-base text-[#5a5562] max-w-lg mx-auto mb-8">
        Es posible que el enlace haya cambiado o tenga un error tipográfico. Puedes volver al inicio,
        usar nuestras calculadoras o explorar el mapa completo de guías.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className="btn-primary">
          Volver al inicio
        </Link>
        <Link href="/mapa-del-sitio/" className="btn-secondary">
          Ver mapa del sitio
        </Link>
      </div>
    </div>
  );
}
