import type { APIRoute } from 'astro';
import { z } from 'zod';

export const prerender = false;

const slugResponseSchema = z.object({
  data: z.array(
    z.object({
      slug: z.string(),
    })
  ),
});

const staticPaths = [
  '/',
  '/catalogo',
  '/documentacion',
  '/nosotros',
  '/contacto',
];

async function fetchSlugs(collection: string): Promise<string[]> {
  const response = await fetch(
    `${import.meta.env.API_ITEMS}/${collection}?fields=slug&limit=-1`
  );

  if (!response.ok) {
    throw new Error(
      `No se pudo obtener el sitemap de ${collection}: ${response.status}`
    );
  }

  const json = await response.json();
  return slugResponseSchema.parse(json).data.map(({ slug }) => slug);
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export const GET: APIRoute = async ({ url }) => {
  const [products, productCategories, articles, articleCategories, articleTags] =
    await Promise.all([
      fetchSlugs('products'),
      fetchSlugs('products_categories'),
      fetchSlugs('articles'),
      fetchSlugs('articles_categories'),
      fetchSlugs('articles_tags'),
    ]);

  const paths = [
    ...staticPaths,
    ...products.map((slug) => `/catalogo/${encodeURIComponent(slug)}`),
    ...productCategories.map(
      (slug) => `/catalogo/categoria/${encodeURIComponent(slug)}`
    ),
    ...articles.map(
      (slug) => `/documentacion/${encodeURIComponent(slug)}`
    ),
    ...articleCategories.map(
      (slug) => `/documentacion/categoria/${encodeURIComponent(slug)}`
    ),
    ...articleTags.map(
      (slug) => `/documentacion/etiqueta/${encodeURIComponent(slug)}`
    ),
  ];

  const urls = paths
    .map((path) => {
      const loc = escapeXml(new URL(path, url.origin).toString());
      return `  <url><loc>${loc}</loc></url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
