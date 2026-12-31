import { defineConfig } from "astro/config";
import { readFileSync } from "node:fs";

export default defineConfig({
  site: `https://${readFileSync("public/CNAME", "utf8").trim()}`,
  output: "static",
  markdown: { shikiConfig: { theme: "github-dark-high-contrast" } },
  compressHTML: false,
  devToolbar: { enabled: false },
  vite: {
    plugins: [
      {
        name: "resume-preview",
        configureServer(server) {
          server.middlewares.use((request, response, next) => {
            if (request.url !== "/resume.pdf") return next();
            response.setHeader("Content-Type", "application/pdf");
            response.end(readFileSync("dist/resume.pdf"));
          });
        },
      },
    ],
  },
});
