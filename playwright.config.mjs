import { defineConfig } from '@playwright/test';

const port = 9410;
const baseURL = `http://127.0.0.1:${port}`;
const bundle = '.playground-e2e/algarve-surf-schools.zip';

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL,
    browserName: 'chromium',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `python3 scripts/build.py --output ${bundle} && wp-playground-cli server --blueprint=${bundle} --port=${port}`,
    // Playground can serve requests before it finishes running the Blueprint.
    wait: { stdout: /WordPress is running on/ },
    timeout: 120_000,
  },
});
