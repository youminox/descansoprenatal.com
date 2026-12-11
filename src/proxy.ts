import { NextResponse, type NextRequest } from "next/server";
import wpIdMap from "../data/wp-id-map.json";
import wpCategories from "../data/categories.json";
import categoryPageCounts from "../data/category-page-counts.json";

const idMap = wpIdMap as Record<string, string>;
const catByTermId = new Map(
  (wpCategories as { termId: number; slug: string }[]).map((c) => [String(c.termId), c.slug])
);
const maxPageMap = categoryPageCounts as Record<string, number>;

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // 1. Legacy WordPress ?p=, ?page_id=, ?cat= redirects
  const p = searchParams.get("p") || searchParams.get("page_id");
  if (p) {
    const target = idMap[p] || "/";
    return NextResponse.redirect(new URL(target, request.url), 301);
  }

  const cat = searchParams.get("cat");
  if (cat) {
    const slug = catByTermId.get(cat);
    const target = slug ? `/category/${slug}/` : "/";
    return NextResponse.redirect(new URL(target, request.url), 301);
  }

  // 2. Out-of-range category pagination -> /category/{cat}/
  const pageMatch = pathname.match(/^\/category\/([a-z0-9-]+)\/page\/(\d+)\/?$/);
  if (pageMatch) {
    const category = pageMatch[1];
    const pageNum = Number(pageMatch[2]);
    const maxPage = maxPageMap[category] || 1;
    if (!Number.isFinite(pageNum) || pageNum <= 1 || pageNum > maxPage) {
      return NextResponse.redirect(new URL(`/category/${category}/`, request.url), 301);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    { source: "/", has: [{ type: "query", key: "p" }] },
    { source: "/", has: [{ type: "query", key: "page_id" }] },
    { source: "/", has: [{ type: "query", key: "cat" }] },
    "/category/:category/page/:page*",
  ],
};
