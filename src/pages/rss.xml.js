import rss from "@astrojs/rss";
import sanitize from "sanitize-html";
import { articles } from "../lib/writing.js";
import { articlePath } from "../data/releases.mjs";
import { projects, studyPath } from "../data/projects.mjs";

export async function GET({ site }) {
  return rss({
    site,
    title: "Shanu Kumawat — Writing",
    description: "Technical articles on the software I build and maintain.",
    items: (await articles()).map(({ id, data, rendered }) => {
      const link = new URL(articlePath(id), site).href;
      const study = new URL(studyPath(data.project), site);
      const html = `${rendered.html}<p><a href="${study}">Case study: ${projects[data.project].title}</a></p>`;
      return {
        link,
        title: data.title,
        description: data.description,
        pubDate: new Date(data.published),
        content: sanitize(html, {
          nonTextTags: ["script", "style", "textarea", "option", "noscript", "fieldset"],
          allowedTags: [...sanitize.defaults.allowedTags, "img"],
          transformTags: {
            a: (tagName, { href }) => ({ tagName, attribs: href ? { href: new URL(href, link).href } : {} }),
            img: (tagName, { src, alt }) => ({ tagName, attribs: { src: new URL(src, link).href, alt } }),
          },
        }),
      };
    }),
  });
}
