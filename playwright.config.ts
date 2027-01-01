import { defineConfig } from "@playwright/test";

// Public pages only. Needs the .env.local values and a finished `npm run build`.
export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: "http://localhost:3200", launchOptions: { executablePath: process.env.CHROMIUM_PATH } },
  webServer: { command: "npx next start -p 3200", url: "http://localhost:3200", reuseExistingServer: true },
});
