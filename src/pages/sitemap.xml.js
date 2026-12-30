import { readingOrder } from "../data/studies.mjs";
import { studyPath } from "../data/projects.mjs";

export function GET({ site }) {
  const routes = ["/", "/about/", "/resume/", "/uses/", "/colophon/", ...readingOrder.map(studyPath)];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((route) => `  <url><loc>${new URL(route, site)}</loc></url>`).join("\n")}
</urlset>\n`,
    { headers: { "Content-Type": "application/xml" } },
  );
}
