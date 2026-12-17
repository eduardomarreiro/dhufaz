import { defineConfig, devices } from '@playwright/test';

/**
 * Ponto de teste 1 da spec: o site inteiro, pré-renderizado, rodando no navegador.
 *
 * - `iphone` e `desktop` rodam sobre o build de teste (conteúdo de exemplo).
 * - `fumaca` roda só os testes de fumaça sobre o build real (conteúdo real).
 * - `comandos` roda sem navegador os comandos do Autor (Faixas e Congelamento) e a
 *   Sequência do Contador.
 */
const PORTA_TESTE = 4310;
const PORTA_REAL = 4311;
const COMANDOS = /(verificar-faixas|congelamento|sequencia-do-contador|espaco-no-ceu)\.spec\.ts/;
const IPHONE_16_PRO_MAX = {
  ...devices['iPhone 16 Pro Max'],
  viewport: { width: 440, height: 956 },
};

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: 'list',
  use: {
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'comandos', testMatch: COMANDOS },
    {
      name: 'iphone',
      testIgnore: [/fumaca\.spec\.ts/, COMANDOS],
      use: {
        ...IPHONE_16_PRO_MAX,
        baseURL: `http://localhost:${PORTA_TESTE}`,
      },
    },
    {
      name: 'desktop',
      testIgnore: [/fumaca\.spec\.ts/, COMANDOS],
      use: {
        ...devices['Desktop Safari'],
        baseURL: `http://localhost:${PORTA_TESTE}`,
      },
    },
    {
      name: 'fumaca',
      testMatch: /fumaca\.spec\.ts/,
      use: {
        ...IPHONE_16_PRO_MAX,
        baseURL: `http://localhost:${PORTA_REAL}`,
      },
    },
  ],
  webServer: [
    {
      command: `npm run build:teste && npx http-server dist/teste/browser -p ${PORTA_TESTE} -s -c-1`,
      url: `http://localhost:${PORTA_TESTE}`,
      reuseExistingServer: false,
      timeout: 180_000,
    },
    {
      command: `npm run build && npx http-server dist/dhufaz/browser -p ${PORTA_REAL} -s -c-1`,
      url: `http://localhost:${PORTA_REAL}`,
      reuseExistingServer: false,
      timeout: 180_000,
    },
  ],
});
