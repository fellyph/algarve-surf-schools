import { expect, test } from '@playwright/test';

test.beforeEach(async ({ context, page, baseURL }) => {
  const siteOrigin = new URL(baseURL).origin;
  await context.route(
    (url) => url.origin !== siteOrigin,
    (route) => route.fulfill({ contentType: 'text/plain', body: 'External page' }),
  );
  await page.goto('/');
});

test('shows the Greek directory and opens the original booking page', async ({ page }) => {
  await expect(page.locator('html')).toHaveAttribute('lang', 'el');
  await expect(page).toHaveTitle(/Σχολές σερφ στο Αλγκάρβε/);
  await expect(page.getByRole('heading', { level: 1, name: /Βρες το κύμα σου/ })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Κύρια πλοήγηση' })).toBeVisible();
  await expect(page.locator('.wordmark')).toHaveText('Αλγκάρβε Σχολές σερφ');
  await page.getByText('Συντελεστές φωτογραφιών').click();
  await expect(page.locator('.credits p')).toHaveText(
    'Φωτογραφίες του Αλγκάρβε στο Unsplash από Bernd Dittrich (Sagres), Tino Rischawy, Cassia Tofano, Pier, Daniel J. Schwarz και Tanya Chuvpylova.',
  );
  await expect(page.getByRole('link', { name: 'Tanya Chuvpylova' })).toHaveAttribute('href', 'https://unsplash.com/photos/aBSx1jGyyVU');

  await page.getByRole('banner').getByRole('link', { name: 'Κλείσε μάθημα' }).click();
  await expect(page).toHaveURL(/#schools$/);
  await expect(page.getByRole('article')).toHaveCount(6);
  await expect(page.getByRole('article').locator('.level-label')).toHaveText([
    'Μάθημα μεσαίου επιπέδου', 'Μάθημα για αρχάριους', 'Μάθημα για αρχάριους',
    'Μάθημα για αρχάριους', 'Μάθημα για προχωρημένους', 'Μάθημα μεσαίου επιπέδου',
  ]);
  await expect(page.getByRole('img', { name: 'Σέρφερ σε αφρισμένο κύμα στα ανοιχτά του Sagres' })).toBeVisible();

  const [bookingPage] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name: 'Κλείσε μάθημα με τη σχολή Sagres Surf School (ανοίγει σε νέα καρτέλα)' }).click(),
  ]);
  await expect(bookingPage).toHaveURL('https://surfsagres.net/frontoffice/availability.php');
});

test('filters and announces Greek results at a mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });

  const area = page.getByRole('combobox', { name: 'Φίλτρο σχολών ανά περιοχή' });
  const status = page.getByRole('status');
  await expect(status).toHaveText('6 σχολές');
  await area.selectOption({ label: 'Sagres' });
  await expect(status).toHaveText('1 σχολή');

  await page.getByRole('button', { name: 'Προχωρημένοι' }).click();
  await expect(status).toHaveText('0 σχολές');
  await expect(page.getByText('Δεν βρέθηκαν σχολές για αυτό το επίπεδο και την περιοχή.')).toBeVisible();

  await page.getByRole('button', { name: 'Δες όλες τις σχολές' }).click();
  await expect(area).toHaveValue('all');
  await expect(page.getByRole('button', { name: 'Όλα τα επίπεδα' })).toBeFocused();
  await expect(status).toHaveText('6 σχολές');

  await page.getByRole('link', { name: 'Δες σχολές για προχωρημένους' }).click();
  await expect(page).toHaveURL(/#schools$/);
  await expect(status).toHaveText('1 σχολή');

  const schools = page.getByRole('article').getByRole('heading', { level: 3 });
  await expect(schools).toHaveText(['Good Feeling Surf School']);
  await page.getByRole('button', { name: 'Μεσαίο επίπεδο' }).click();
  await expect(status).toHaveText('2 σχολές');
  await expect(schools).toHaveText(['Algarve Adventure', 'Portimão Surf Clube']);
  await page.getByRole('button', { name: 'Αρχάριοι' }).click();
  await expect(status).toHaveText('3 σχολές');
  await expect(schools).toHaveText(['Sagres Surf School', 'Tiny Whale Surf School', 'Algarve Surf School']);
});
