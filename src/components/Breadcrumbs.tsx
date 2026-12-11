import Link from "next/link";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export default function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Ruta de navegación" className="text-xs sm:text-sm text-[#6b6772] mb-5">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="inline-flex items-center gap-1.5">
              {i > 0 && <span aria-hidden="true" className="text-[#c8b9b0]">/</span>}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="hover:text-[#b8646a] transition-colors no-underline"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-[#2b2a33] font-medium line-clamp-1">{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
