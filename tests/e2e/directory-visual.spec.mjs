import { expect, test } from '@playwright/test';

const viewports = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};

for (const [device, viewport] of Object.entries(viewports)) {
  test(`directory with and without results on ${device}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const directory = page.locator('#schools');
    await directory.getByRole('button', { name: 'Advanced' }).click();
    await expect(directory.getByRole('status')).toHaveText('4 schools');
    await page.evaluate(async () => { await document.fonts.ready; });
    await expect(directory).toHaveScreenshot(`${device}-four-schools.webp`);

    await directory.getByRole('combobox', { name: 'Filter schools by area' }).selectOption({ label: 'Sagres' });
    await expect(directory.getByRole('status')).toHaveText('0 schools');
    await expect(directory).toHaveScreenshot(`${device}-empty.webp`);
  });
}
