const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({
  testDir: "tests",
  workers: 2,
  webServer: {
    command: "python3 -m http.server 4173 --bind 127.0.0.1 --directory _site",
    port: 4173,
    stderr: "ignore",
  },
  use: {
    baseURL: "http://127.0.0.1:4173",
    reducedMotion: "reduce",
    colorScheme: "dark",
  },
  projects: [
    {
      name: "chromium",
      use: { browserName: "chromium", launchOptions: { args: ["--enable-unsafe-swiftshader"] } },
    },
    { name: "firefox", use: { browserName: "firefox" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
});
