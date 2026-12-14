import { defineConfig, devices } from '@playwright/test';

const WEB = 'http://localhost:5180';

// Em ambientes sem as bibliotecas de sistema do Chromium, BTS_CHROMIUM_LIBS aponta para cópias locais.
const launchOptions = process.env.BTS_CHROMIUM_LIBS
  ? { env: { ...process.env, LD_LIBRARY_PATH: process.env.BTS_CHROMIUM_LIBS } as Record<string, string> }
  : {};

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: { baseURL: WEB, trace: 'retain-on-failure', screenshot: 'only-on-failure', launchOptions },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } }, grepInvert: /@mobile/ },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, grep: /@mobile/ },
  ],
  webServer: {
    command: 'pnpm build:packages && pnpm --filter @bts/api build && pnpm --filter @bts/api exec tsx test/support/e2e-stack.ts',
    url: WEB,
    timeout: 240_000,
    reuseExistingServer: false,
    stdout: 'pipe',
  },
});
