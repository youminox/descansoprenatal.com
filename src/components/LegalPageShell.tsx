import Breadcrumbs from "@/components/Breadcrumbs";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import { getContextualRecommendations } from "@/lib/amazon";

export default function LegalPageShell({
  title,
  breadcrumb,
  updated = "11 de diciembre de 2026",
  children,
}: {
  title: string;
  breadcrumb: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="py-10 sm:py-14">
      <div className="wrap max-w-4xl">
        <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: breadcrumb }]} />
        <article className="rounded-3xl border border-[#eadfd6] bg-white p-6 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#b8646a] mb-2">
            Información institucional y transparencia · Actualizado: {updated}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#2b2a33] mb-6">{title}</h1>
          <div className="article-prose max-w-none">{children}</div>
        </article>
        <AmazonAffiliateBox products={getContextualRecommendations("tipos-de-almohadas")} />
      </div>
    </div>
  );
}
