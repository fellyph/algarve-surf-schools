import { expect, test } from '@playwright/test';
import { join } from 'node:path';

test('changing area preserves the featured lesson level', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#schools');
  const directory = page.locator('#schools');
  const area = directory.getByRole('combobox');
  const status = directory.getByRole('status');
  for (const [level, count] of [['Beginner', '3 schools'], ['Intermediate', '2 schools'], ['Advanced', '1 school']]) {
    await directory.getByRole('button', { name: level, exact: true }).click();
    await expect(status).toHaveText(count);
  }
  await expect(directory.getByRole('article').getByRole('heading')).toHaveText('Good Feeling Surf School');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await area.selectOption('sagres');
  await expect(area).toHaveValue('sagres');

  const evidence = process.env.REPAIR_EVIDENCE;
  try {
    await expect(directory.getByRole('button', { name: 'Advanced' })).toHaveAttribute('aria-pressed', 'true');
  } catch (error) {
    if (evidence) {
      await expect(directory.getByRole('button', { name: 'All levels', pressed: true })).toBeVisible();
      await expect(directory.getByRole('article').getByRole('heading')).toHaveText('Sagres Surf School');
      await expect(directory.getByText('Beginner lesson', { exact: true }).filter({ visible: true })).toBeVisible();
      await directory.screenshot({ path: join(evidence, 'sagres-before.png') });
    }
    throw error;
  }
  await expect(status).toHaveText('0 schools');
  await expect(directory.getByRole('article')).toHaveCount(0);
  await expect(directory.getByText('No schools match this level and area.')).toBeVisible();
  if (evidence) await directory.screenshot({ path: join(evidence, 'sagres-after.png') });
});
