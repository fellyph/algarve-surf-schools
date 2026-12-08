import { expect, test } from '@playwright/test';

test.beforeEach(async ({ context, page, baseURL }) => {
  const siteOrigin = new URL(baseURL).origin;
  await context.route(
    (url) => url.origin !== siteOrigin,
    (route) => route.fulfill({ contentType: 'text/plain', body: 'External page' }),
  );
  await page.goto('/');
});

test('opens a school booking page from the homepage', async ({ page }) => {
  const main = page.getByRole('main');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
  await expect(main.getByRole('heading', { level: 1, name: /Find your wave/ })).toBeVisible();
  await page.getByRole('banner').getByRole('link', { name: 'Book a class' }).click();
  await expect(page).toHaveURL(/#schools$/);
  await expect(main.getByRole('status')).toHaveText('6 schools');
  await expect(main.getByRole('article')).toHaveCount(6);

  const [bookingPage] = await Promise.all([
    page.waitForEvent('popup'),
    main.getByRole('link', { name: /Book a class with Sagres Surf School/ }).click(),
  ]);
  await expect(bookingPage).toHaveURL('https://surfsagres.net/frontoffice/availability.php');
  await expect(page).toHaveURL(/#schools$/);
});

test('lets visitors switch schools and open their websites for contact', async ({ page }) => {
  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  await navigation.getByRole('link', { name: 'School directory' }).click();
  await expect(page).toHaveURL(/#schools$/);

  const area = page.getByRole('combobox', { name: 'Filter schools by area' });
  const schools = page.getByRole('main').getByRole('article');
  await area.selectOption({ label: 'Sagres' });

  const [sagresWebsite] = await Promise.all([
    page.waitForEvent('popup'),
    schools.getByRole('link', { name: 'Sagres Surf School', exact: true }).click(),
  ]);
  await expect(sagresWebsite).toHaveURL('https://surfsagres.net/');
  await sagresWebsite.close();

  await area.selectOption({ label: 'Lagos' });
  await expect(schools).toHaveCount(1);
  const [tinyWhaleWebsite] = await Promise.all([
    page.waitForEvent('popup'),
    schools.getByRole('link', { name: 'Tiny Whale Surf School', exact: true }).click(),
  ]);
  await expect(tinyWhaleWebsite).toHaveURL('https://www.tinywhalesurfschool.com/');
});

test('combines area and level filters and resets an empty result', async ({ page }) => {
  const area = page.getByRole('combobox', { name: 'Filter schools by area' });
  const allLevels = page.getByRole('button', { name: 'All levels' });
  const advanced = page.getByRole('button', { name: 'Advanced' });
  const status = page.getByRole('status');
  const schools = page.getByRole('main').getByRole('article');

  await area.selectOption({ label: 'Sagres' });
  await expect(status).toHaveText('1 school');
  await expect(schools).toHaveCount(1);
  await expect(schools.getByRole('heading')).toHaveText('Sagres Surf School');

  await advanced.click();
  await expect(advanced).toHaveAttribute('aria-pressed', 'true');
  await expect(status).toHaveText('0 schools');
  await expect(schools).toHaveCount(0);
  await expect(page.getByText('No schools match this level and area.')).toBeVisible();

  await page.getByRole('button', { name: 'Show all schools' }).click();
  await expect(area).toHaveValue('all');
  await expect(allLevels).toHaveAttribute('aria-pressed', 'true');
  await expect(allLevels).toBeFocused();
  await expect(status).toHaveText('6 schools');
  await expect(schools).toHaveCount(6);
  await expect(page.getByText('No schools match this level and area.')).toBeHidden();
});

test('applies the level guide selection across all areas', async ({ page }) => {
  const area = page.getByRole('combobox', { name: 'Filter schools by area' });
  await area.selectOption({ label: 'Sagres' });

  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Surf levels' }).click();
  await expect(page).toHaveURL(/#levels$/);
  await page.getByRole('link', { name: 'See advanced schools' }).click();

  const advanced = page.getByRole('button', { name: 'Advanced' });
  await expect(page).toHaveURL(/#schools$/);
  await expect(area).toHaveValue('all');
  await expect(advanced).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status')).toHaveText('4 schools');
  await expect(page.getByRole('main').getByRole('article').getByRole('heading')).toHaveText([
    'Algarve Adventure',
    'Tiny Whale Surf School',
    'Good Feeling Surf School',
    'Portimão Surf Clube',
  ]);
});

test('announces all three plural forms supplied by WordPress', async ({ page }) => {
  await page.evaluate(() => {
    wp.i18n.setLocaleData({
      '': {
        lang: 'pl',
        plural_forms: 'nplurals=3; plural=(n == 1 ? 0 : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 1 : 2);',
      },
      '%s school': ['%s szkoła', '%s szkoły', '%s szkół'],
    }, 'algarve-surf-schools');
  });

  const area = page.getByRole('combobox', { name: 'Filter schools by area' });
  const advanced = page.getByRole('button', { name: 'Advanced' });
  const status = page.getByRole('status');

  await area.selectOption('sagres');
  await expect(status).toHaveText('1 szkoła');
  await advanced.click();
  await expect(status).toHaveText('0 szkół');
  await area.selectOption('all');
  await expect(status).toHaveText('4 szkoły');
});
