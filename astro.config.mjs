import { defineConfig } from "astro/config";
import { readFileSync } from "node:fs";

export default defineConfig({
  site: `https://${readFileSync("public/CNAME", "utf8").trim()}`,
  output: "static",
  compressHTML: false,
  devToolbar: { enabled: false },
});
