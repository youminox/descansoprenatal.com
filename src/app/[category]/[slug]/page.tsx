import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleLayout from "@/components/ArticleLayout";
import {
  getAllArticlesIndex,
  getArticleIndexByCatSlug,
  getIndexMap,
  getRelatedArticles,
  loadFullArticle,
} from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllArticlesIndex().map((a) => ({
    category: a.category,
    slug: a.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;
  const idx = getArticleIndexByCatSlug(category, slug);
  if (!idx) return {};

  const noindex = idx.robots.includes("noindex");

  return {
    title: idx.metaTitle,
    description: idx.metaDescription,
    alternates: {
      canonical: idx.canonical || `${SITE_URL}${idx.path}`,
    },
    robots: {
      index: !noindex,
      follow: true,
    },
    openGraph: {
      type: "article",
      title: idx.metaTitle,
      description: idx.metaDescription,
      url: `${SITE_URL}${idx.path}`,
      publishedTime: idx.datePublished,
      modifiedTime: idx.dateModified || idx.datePublished,
      ...(idx.image?.src
        ? {
            images: [
              {
                url: `${SITE_URL}${idx.image.src}`,
                width: idx.image.width,
                height: idx.image.height,
                alt: idx.image.alt || idx.title,
              },
            ],
          }
        : {}),
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const article = loadFullArticle(category, slug);
  if (!article) notFound();

  const related = getRelatedArticles(article.relatedPaths);
  const canonicalLeader = article.canonicalTargetPath
    ? getIndexMap().get(article.canonicalTargetPath) || null
    : null;

  return (
    <ArticleLayout
      article={article}
      related={related}
      canonicalLeader={canonicalLeader}
    />
  );
}
