import { defineConfig } from '@playwright/test';

const locales = [
  { name: 'en', port: 9410, testIgnore: '**/directory-el.spec.mjs' },
  { name: 'el', port: 9411, testMatch: '**/directory-el.spec.mjs' },
];

export default defineConfig({
  testDir: './tests/e2e',
  outputDir: process.env.REPAIR_EVIDENCE ? process.env.REPAIR_EVIDENCE + '/browser' : 'test-results',
  reporter: process.env.REPAIR_EVIDENCE
    ? [['list'], ['json', { outputFile: process.env.REPAIR_EVIDENCE + '/playwright.json' }]]
    : 'list',
  use: {
    screenshot: 'only-on-failure',
    browserName: 'chromium',
    trace: 'retain-on-failure',
  },
  projects: locales.map(({ port, ...project }) => ({
    ...project,
    use: { baseURL: `http://127.0.0.1:${port}` },
  })),
  webServer: locales.map(({ name, port }) => {
    const bundle = `.playground-e2e/algarve-surf-schools-${name}.zip`;
    return {
      command: `python3 scripts/build.py --test-runtime --locale ${name} --output ${bundle} && wp-playground-cli server --blueprint=${bundle} --port=${port}`,
      // Playground can serve requests before it finishes running the Blueprint.
      wait: { stdout: /WordPress is running on/ },
      timeout: 120_000,
    };
  }),
});
