import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { z } from "zod";
// src/pages/sitemap.xml.ts
var sitemap_xml_exports = /* @__PURE__ */ __exportAll({
	GET: () => GET,
	prerender: () => false
});
var slugResponseSchema = z.object({ data: z.array(z.object({ slug: z.string() })) });
var staticPaths = [
	"/",
	"/catalogo",
	"/documentacion",
	"/nosotros",
	"/contacto"
];
async function fetchSlugs(collection) {
	const response = await fetch(`https://api-mevasa.mevasa-comercializadora.com/items/${collection}?fields=slug&limit=-1`);
	if (!response.ok) throw new Error(`No se pudo obtener el sitemap de ${collection}: ${response.status}`);
	const json = await response.json();
	return slugResponseSchema.parse(json).data.map(({ slug }) => slug);
}
function escapeXml(value) {
	return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;").replaceAll("'", "&apos;");
}
var GET = async ({ url }) => {
	const [products, productCategories, articles, articleCategories, articleTags] = await Promise.all([
		fetchSlugs("products"),
		fetchSlugs("products_categories"),
		fetchSlugs("articles"),
		fetchSlugs("articles_categories"),
		fetchSlugs("articles_tags")
	]);
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[
		...staticPaths,
		...products.map((slug) => `/catalogo/${encodeURIComponent(slug)}`),
		...productCategories.map((slug) => `/catalogo/categoria/${encodeURIComponent(slug)}`),
		...articles.map((slug) => `/documentacion/${encodeURIComponent(slug)}`),
		...articleCategories.map((slug) => `/documentacion/categoria/${encodeURIComponent(slug)}`),
		...articleTags.map((slug) => `/documentacion/etiqueta/${encodeURIComponent(slug)}`)
	].map((path) => {
		return `  <url><loc>${escapeXml(new URL(path, url.origin).toString())}</loc></url>`;
	}).join("\n")}
</urlset>`;
	return new Response(xml, { headers: {
		"Content-Type": "application/xml; charset=utf-8",
		"Cache-Control": "public, max-age=3600"
	} });
};
// \0virtual:astro:page:src/pages/sitemap.xml@_@ts
var page = () => sitemap_xml_exports;
export { page };
