import { expect, test } from '@playwright/test';

const initialState = { area: 'All areas', level: 'All levels' };
const areas = [initialState.area, 'Aljezur', 'Carrapateira', 'Lagos', 'Portimão', 'Raposeira', 'Sagres'];
const surfLevels = ['Beginner', 'Intermediate', 'Advanced'];
const levels = [initialState.level, ...surfLevels];

const catalog = [
  { name: 'Algarve Adventure', area: 'Aljezur', level: 'Intermediate' },
  { name: 'Sagres Surf School', area: 'Sagres', level: 'Beginner' },
  { name: 'Tiny Whale Surf School', area: 'Lagos', level: 'Beginner' },
  { name: 'Algarve Surf School', area: 'Carrapateira', level: 'Beginner' },
  { name: 'Good Feeling Surf School', area: 'Raposeira', level: 'Advanced' },
  { name: 'Portimão Surf Clube', area: 'Portimão', level: 'Intermediate' },
];

function expectedSchools({ area, level }) {
  return catalog
    .filter((school) => (area === initialState.area || school.area === area)
      && (level === initialState.level || school.level === level))
    .map((school) => school.name);
}

function areaFilter(page) {
  return page.getByRole('combobox', { name: 'Filter schools by area' });
}

function levelFilters(page) {
  return page.getByRole('group', { name: 'Filter schools by surf level' });
}

async function expectDirectoryState(page, state) {
  const expected = expectedSchools(state);
  const articles = page.getByRole('main').getByRole('article');
  const emptyMessage = page.getByText('No schools match this level and area.');
  const reset = page.getByRole('button', { name: 'Show all schools' });
  const count = `${expected.length} ${expected.length === 1 ? 'school' : 'schools'}`;

  await expect(areaFilter(page).locator('option:checked')).toHaveText(state.area);
  await expect(levelFilters(page).getByRole('button', { pressed: true })).toHaveText(state.level);
  await expect(articles).toHaveCount(expected.length);
  await expect(articles.getByRole('heading', { level: 3 })).toHaveText(expected);
  await expect(page.getByRole('status')).toHaveText(count);
  await expect(emptyMessage).toBeVisible({ visible: expected.length === 0 });
  await expect(reset).toBeVisible({ visible: expected.length === 0 });
}

test.describe('directory filter verification', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('starts with the specified filter choices and all schools', async ({ page }) => {
    await expect(areaFilter(page).locator('option')).toHaveText(areas);
    await expect(levelFilters(page).getByRole('button')).toHaveText(levels);
    await expectDirectoryState(page, initialState);
    await expect(page.getByRole('article').locator('.level-label')).toHaveText(
      catalog.map(({ level }) => `${level} lesson`),
    );
  });

  for (const area of areas) {
    for (const level of levels) {
      test(`from ${area} / ${level}`, async ({ page }) => {
        const source = { area, level };
        const chooseArea = (label) => areaFilter(page).selectOption({ label });
        const levelButton = (name) => levelFilters(page).getByRole('button', { name, exact: true });

        async function verifyTransition(name, action, target) {
          await test.step(name, async () => {
            await chooseArea(source.area);
            await levelButton(source.level).click();
            await expectDirectoryState(page, source);

            await action();
            await expectDirectoryState(page, target);
          });
        }

        for (const nextArea of areas) {
          await verifyTransition(`select ${nextArea}`, () => chooseArea(nextArea), { area: nextArea, level });
        }

        for (const nextLevel of levels) {
          await verifyTransition(`press ${nextLevel}`, () => levelButton(nextLevel).click(), { area, level: nextLevel });
        }

        for (const nextLevel of surfLevels) {
          const linkName = `See ${nextLevel.toLowerCase()} schools`;
          const guideLink = page.getByRole('link', { name: linkName, exact: true });
          await verifyTransition(`follow ${linkName}`, () => guideLink.click(), { area: initialState.area, level: nextLevel });
        }

        if (expectedSchools(source).length === 0) {
          await verifyTransition('show all schools', async () => {
            await page.getByRole('button', { name: 'Show all schools' }).click();
            await expect(levelButton(initialState.level)).toBeFocused();
          }, initialState);
        }
      });
    }
  }
});
