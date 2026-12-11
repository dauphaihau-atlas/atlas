import {
  expect, test, type Locator, type Page,
} from '@playwright/test';

const MAP_READY_TIMEOUT = 20_000;
const NAVIGATION_TIMEOUT = 20_000;

type MapView = { center?: [number, number]; zoom?: number };

type AtlasMapBridge = {
  getMaxZoom: () => number;
  getZoom: () => number;
  jumpTo: (view: MapView) => void;
  once: (event: 'idle', listener: () => void) => void;
};

/** 1×1 transparent PNG used in place of Natural Earth raster tiles. */
const TRANSPARENT_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

/** TileJSON pointing at the stubbed endpoint; the tiles themselves are empty. */
const EMPTY_TILEJSON = JSON.stringify({
  tiles: ['https://tiles.openfreemap.org/backup_planet/{z}/{x}/{y}'],
  minzoom: 0,
  maxzoom: 22,
});

/** Zero-length Mapbox Vector Tile: valid protobuf with no layers. */
const EMPTY_VECTOR_TILE = Buffer.alloc(0);

test.beforeEach(async ({ page }) => {
  await page.route('https://tiles.openfreemap.org/natural_earth/**', (route) => route.fulfill({
    status: 200,
    contentType: 'image/png',
    body: TRANSPARENT_PNG,
  }));

  await page.route('https://tiles.openfreemap.org/backup_planet**', (route) => {
    const { pathname } = new URL(route.request().url());

    if (pathname === '/backup_planet') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: EMPTY_TILEJSON,
      });
    }

    return route.fulfill({
      status: 200,
      contentType: 'application/vnd.mapbox-vector-tile',
      body: EMPTY_VECTOR_TILE,
    });
  });
});

/** Wait for MapLibre to finish loading its sources and layers. */
async function waitForMapReady(page: Page) {
  await expect(page.locator('[data-map-ready="true"]')).toBeVisible({
    timeout: MAP_READY_TIMEOUT,
  });
}

async function jumpMap(page: Page, view: MapView) {
  await page.evaluate((target) => {
    const map = (window as unknown as Window & { __atlasMap?: AtlasMapBridge }).__atlasMap;

    if (!map) {
      throw new Error('__atlasMap bridge is unavailable');
    }

    const { promise, resolve } = Promise.withResolvers<void>();
    const fallback = window.setTimeout(resolve, 5_000);

    map.once('idle', () => {
      window.clearTimeout(fallback);
      resolve();
    });
    map.jumpTo(target);

    return promise;
  }, view);
}

async function getMapMetrics(page: Page) {
  return page.evaluate(() => {
    const map = (window as unknown as Window & { __atlasMap?: AtlasMapBridge }).__atlasMap;

    if (!map) {
      throw new Error('__atlasMap bridge is unavailable');
    }

    return { maxZoom: map.getMaxZoom(), zoom: map.getZoom() };
  });
}

/** Wait for map fly/zoom animations to stop so projected positions are final. */
async function waitForPingSettled(ping: Locator) {
  let previous = await ping.evaluate((element) => element.style.transform);

  await expect.poll(async () => {
    const current = await ping.evaluate((element) => element.style.transform);
    const settled = current === previous;

    previous = current;

    return settled;
  }, { timeout: MAP_READY_TIMEOUT, intervals: [250] }).toBe(true);
}

/** Activate a tab without depending on pointer hit-testing the sticky header. */
async function activateTab(tab: Locator) {
  await tab.scrollIntoViewIfNeeded();
  await tab.focus();
  await tab.press('Enter');
}

/**
 * Select place types in the filter panel. Each selection keeps the popup open,
 * so every label is applied before the popup is dismissed.
 */
async function selectPlaceTypes(dialog: Locator, ...labels: string[]) {
  const combobox = dialog.getByRole('combobox', { name: 'Place types' });

  await combobox.click();

  for (const label of labels) {
    await dialog
      .page()
      .getByRole('option', { name: new RegExp(`^${label}\\b`) })
      .click();
  }

  await combobox.press('Escape');
}

test('English atlas defaults to the place list without selecting a place', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('link', { name: /Atlas/ })).toBeVisible();
  await expect(page.getByTestId('map-canvas')).toBeVisible();
  await expect(page.getByTestId('map-count')).toHaveText('1,335 places');
  await expect(page).not.toHaveURL(/place=/);

  const panel = page.getByRole('complementary');

  await expect(panel.getByRole('heading', { name: 'Place list' })).toBeVisible();
  await expect(panel.getByTestId('place-list-row')).toHaveCount(1335);
  await expect(panel.getByTestId('place-list-close')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Jerusalem' })).toHaveCount(0);
});

test('deep links open a place and closing it returns to the place list', async ({ page }) => {
  await page.goto('/?place=rome');

  const panel = page.getByRole('complementary');

  await expect(panel.getByRole('heading', { name: 'Rome' })).toBeVisible();
  await expect(page).toHaveURL(/place=rome/);

  await panel.getByRole('button', { name: 'Close' }).click();

  await expect(page).not.toHaveURL(/place=/);
  await expect(panel.getByRole('heading', { name: 'Place list' })).toBeVisible();
});

test('place list hides the eyebrow and total count in its header', async ({ page }) => {
  await page.goto('/');

  const panel = page.getByRole('complementary');

  await expect(panel.getByRole('heading', { name: 'Place list' })).toBeVisible();
  await expect(panel.getByText('CURRENT PLACES')).toHaveCount(0);
  await expect(panel.getByText('1,335 places')).toHaveCount(0);
});

test('place list sorts by most references and by name', async ({ page }) => {
  await page.goto('/');

  const panel = page.getByRole('complementary');
  const rows = panel.getByTestId('place-list-row');

  await expect(rows).toHaveCount(1335);
  await expect(rows.first()).toContainText('Jerusalem');
  await expect(rows.first()).toContainText('references');

  await panel.getByRole('button', { name: /Most references/ }).click();
  await page.getByRole('menuitem', { name: 'Name, A–Z' }).click();

  await expect(rows.first()).toContainText('Abana');
  await expect(panel.getByRole('button', { name: /Name, A–Z/ })).toBeVisible();

  await panel.getByRole('button', { name: /Name, A–Z/ }).click();
  await page.getByRole('menuitem', { name: 'Most references' }).click();

  await expect(rows.first()).toContainText('Jerusalem');
});

test('clicking a place list row opens its details', async ({ page }) => {
  await page.goto('/');

  const panel = page.getByRole('complementary');

  await panel.getByTestId('place-list-row').first().click();

  await expect(page).toHaveURL(/place=jerusalem/);
  await expect(panel.getByRole('heading', { name: 'Jerusalem' })).toBeVisible();
  await expect(panel.getByRole('heading', { name: 'Place list' })).toHaveCount(0);
});

test('the places badge returns from details to the place list', async ({ page }) => {
  await page.goto('/?place=jerusalem');

  const panel = page.getByRole('complementary');

  await expect(panel.getByRole('heading', { name: 'Jerusalem' })).toBeVisible();

  await page.getByRole('button', { name: 'Show place list' }).click();

  await expect(page).not.toHaveURL(/place=/);
  await expect(panel.getByRole('heading', { name: 'Place list' })).toBeVisible();
  await expect(panel.getByRole('heading', { name: 'Jerusalem' })).toHaveCount(0);
});

test('mobile badge opens the place list and a row opens details', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const sheet = page.locator('div.fixed.inset-x-0.bottom-0');

  await expect(sheet).toHaveCount(0);
  await expect(page).not.toHaveURL(/place=/);

  await page.getByTestId('map-count').click();

  await expect(sheet.getByRole('heading', { name: 'Place list' })).toBeVisible();

  await sheet.getByTestId('place-list-row').first().click();

  await expect(page).toHaveURL(/place=jerusalem/);
  await expect(sheet.getByRole('heading', { name: 'Jerusalem' })).toBeVisible();
  await expect(sheet.getByRole('heading', { name: 'Place list' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Show place list' }).click();

  await expect(page).not.toHaveURL(/place=/);
  await expect(sheet.getByRole('heading', { name: 'Place list' })).toBeVisible();

  await sheet.getByTestId('place-list-close').click();

  await expect(sheet).toHaveCount(0);
});

test('only the active viewport shows a place panel', async ({ page }) => {
  await page.goto('/?place=rome');

  const sheet = page.locator('div.fixed.inset-x-0.bottom-0');

  await expect(page.getByRole('complementary')).toHaveCount(1);
  await expect(page.locator('aside')).toBeVisible();
  await expect(sheet).toHaveCount(0);

  await page.setViewportSize({ width: 390, height: 844 });

  await expect(page.locator('aside')).toBeHidden();
  await expect(sheet).toHaveCount(1);
  await expect(sheet.getByRole('heading', { name: 'Rome' })).toBeVisible();
});

test('atlas hydrates without hydration warnings', async ({ page }) => {
  const hydrationErrors: string[] = [];

  page.on('console', (message) => {
    if (message.type() === 'error' && /hydrated but some attributes|hydration-mismatch/i.test(message.text())) {
      hydrationErrors.push(message.text());
    }
  });

  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Journeys', exact: true })).toBeEnabled();
  await expect(page.getByTestId('map-canvas')).toBeVisible();

  expect(hydrationErrors).toEqual([]);
});

test('place header caps types at two and reveals the rest on hover', async ({ page }) => {
  await page.goto('/?place=migron-1');

  const panel = page.getByRole('complementary');
  const label = panel.getByText('Settlement/Region/...', { exact: true });

  await expect(label).toBeVisible();

  await label.hover();

  await expect(page.getByRole('tooltip')).toHaveText('Settlement / Region / River');
});

test('place header shows up to two types without a tooltip', async ({ page }) => {
  await page.goto('/?place=atharim');

  const panel = page.getByRole('complementary');
  const label = panel.getByText('Settlement/Road', { exact: true });

  await expect(label).toBeVisible();

  await label.hover();

  await expect(page.getByRole('tooltip')).toHaveCount(0);
});

test.describe('touch tooltip', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('tapping the type badge opens its tooltip', async ({ page }) => {
    await page.goto('/?place=migron-1');

    const label = page
      .getByText('Settlement/Region/...', { exact: true })
      .filter({ visible: true });

    await expect(label).toBeVisible();

    const box = await label.boundingBox();
    const centerX = (box?.x ?? 0) + ((box?.width ?? 0) / 2);
    const centerY = (box?.y ?? 0) + ((box?.height ?? 0) / 2);

    await page.touchscreen.tap(centerX, centerY);

    await expect(page.getByRole('tooltip').filter({ visible: true }))
      .toHaveText('Settlement / Region / River');
  });
});

test('English place panel shows the editorial header and stats on /', async ({ page }) => {
  await page.goto('/?place=jerusalem');

  const panel = page.getByRole('complementary');
  const heading = page.getByRole('heading', { name: 'Jerusalem' });

  await expect(heading).toBeVisible();
  await expect(heading).toHaveCSS('font-family', /Literata|literata/i);
  await expect(panel.getByText('Settlement', { exact: true })).toBeVisible();
  await expect(panel.getByText('Old & New Testament', { exact: true })).toBeVisible();

  const referencesStat = panel.getByTestId('stat-references');
  const booksStat = panel.getByTestId('stat-books');

  await expect(referencesStat).toContainText('Verses referenced');
  await expect(booksStat).toContainText('Books referenced');

  await expect(panel.getByText('Biblical context', { exact: true })).toBeVisible();
  await expect(
    panel.getByText(/David ruled from Jerusalem\./),
  ).toBeVisible();
  await expect(panel.getByRole('link', { name: /2 Sm 5:5/ })).toBeVisible();
  await expect(panel.getByRole('link', { name: /Mt 20:17-18/ })).toBeVisible();
  await expect(panel.getByRole('link', { name: /Acts 2:5/ })).toBeVisible();
  await expect(panel.getByText('Modern site', { exact: true })).toBeVisible();
  await expect(panel.getByText('Scripture footprint', { exact: true })).toBeVisible();
  await expect(panel.getByText('Most referenced books', { exact: true })).toBeVisible();
  await expect(panel.getByText('Jeremiah', { exact: true })).toBeVisible();
  await expect(panel.getByText('Journeys through this place', { exact: true })).toBeVisible();
  await expect(panel.getByText('The Ark Comes to Jerusalem', { exact: true })).toBeVisible();

  await expect(panel.getByText('35.2342, 31.7767')).toHaveCount(0);
  await expect(panel.getByText('Coordinates', { exact: true })).toHaveCount(0);

  await panel.getByTestId('overview-modern-site').getByRole('button').click();

  await expect(panel.getByText('35.2342, 31.7767')).toBeVisible();
  await expect(panel.getByText('Coordinates', { exact: true })).toBeVisible();
  await expect(panel.getByText('Location confidence', { exact: true })).toBeVisible();
  await expect(
    panel.getByTestId('location-confidence').getByText('High', { exact: true }),
  ).toBeVisible();
  await expect(panel.getByRole('link', { name: 'Open source record' })).toBeVisible();
});

test('places without biblical context do not show the generated reference span', async ({ page }) => {
  await page.goto('/?place=shechem');

  const panel = page.getByRole('complementary');

  await expect(panel.getByText('Modern site', { exact: true })).toBeVisible();
  await expect(panel.getByText('Biblical context', { exact: true })).toHaveCount(0);
  await expect(panel.getByText(/references across/)).toHaveCount(0);
});

test('popular places render their authored biblical context', async ({ page }) => {
  await page.goto('/?place=bethlehem-1');

  const panel = page.getByRole('complementary');

  await expect(panel.getByText('Biblical context', { exact: true })).toBeVisible();
  await expect(panel.getByText(/hometown of David/)).toBeVisible();
  await expect(panel.getByRole('link', { name: /Mt 2:1/ })).toBeVisible();
});

test('the overview hides the journey list while a journey is active', async ({ page }) => {
  await page.goto('/?journey=final-journey&place=jerusalem');

  const panel = page.getByRole('complementary');

  await expect(panel.getByTestId('journey-guide')).toContainText(
    'The Final Journey to Jerusalem',
  );
  await expect(
    panel.getByText('Journeys through this place', { exact: true }),
  ).toHaveCount(0);
});

test('local Vietnamese-first font stack is applied to body, headings, scripture and coordinates', async ({ page }) => {
  await page.goto('/?place=jerusalem');

  const panel = page.getByRole('complementary');

  await expect(page.locator('html')).toHaveCSS(
    'font-family',
    /Be Vietnam Pro|beVietnamPro|be-vietnam-pro/i,
  );
  await expect(panel.getByRole('heading', { name: 'Jerusalem' })).toHaveCSS(
    'font-family',
    /Literata/i,
  );

  await panel.getByRole('tab', { name: 'References' }).click();
  await expect(panel.getByText('1 Chr 11:4', { exact: true })).toHaveCSS(
    'font-family',
    /Literata|literata/i,
  );

  await panel.getByRole('tab', { name: 'Location' }).click();
  await expect(panel.getByText('35.2342, 31.7767')).toHaveCSS(
    'font-family',
    /Geist Mono|geistMono|geist-mono/i,
  );
});

test('Vietnamese locale renders diacritics with the local Vietnamese-first stack', async ({ page }) => {
  await page.goto('/vi/?place=jerusalem');

  const panel = page.getByRole('complementary');
  const heading = panel.getByRole('heading', { name: 'Giê-ru-sa-lem' });

  await expect(heading).toBeVisible();
  await expect(heading).toHaveCSS('font-family', /Literata/i);
  await expect(panel.getByText('Khu định cư', { exact: true })).toHaveCSS(
    'font-family',
    /Be Vietnam Pro|beVietnamPro|be-vietnam-pro/i,
  );
});

test('Vietnamese reference badges use localized abbreviations while chapter labels stay full', async ({ page }) => {
  await page.goto('/vi/?place=jerusalem');

  const panel = page.getByRole('complementary');

  await panel.getByRole('tab', { name: 'Tham chiếu' }).click();

  for (const citation of [
    '1 Sb 11:4',
    '1 Sb 11:8',
    '1 Sb 14:3-4',
  ]) {
    await expect(panel.getByText(citation, { exact: true })).toBeVisible();
  }

  for (const chapterLabel of [
    '1 Sử Ký 11',
    '1 Sử Ký 14',
  ]) {
    await expect(panel.getByText(chapterLabel, { exact: true })).toBeVisible();
  }
});

test('selected place shows an animated ping overlay @map', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/?place=thessalonica');

  await waitForMapReady(page);

  const ping = page.getByTestId('selected-ping');

  await expect(ping).toBeVisible({ timeout: MAP_READY_TIMEOUT });
  await waitForPingSettled(ping);

  const initial = await ping.evaluate(
    (element) => element.style.transform,
  );

  const { zoom } = await getMapMetrics(page);

  await jumpMap(page, { zoom: zoom - 1 });

  await expect(ping).not.toHaveCSS('transform', initial, {
    timeout: MAP_READY_TIMEOUT,
  });
});

test('selected place is URL-driven and can be closed on /vi/', async ({ page }) => {
  await page.goto('/vi/?place=jerusalem');

  const panel = page.getByRole('complementary');

  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await expect(page.getByRole('heading', { name: 'Giê-ru-sa-lem' })).toBeVisible();
  await expect(panel.getByText('Khu định cư', { exact: true })).toBeVisible();
  await expect(panel.getByText('Cựu & Tân Ước', { exact: true })).toBeVisible();
  await expect(panel.getByText('Bối cảnh Kinh Thánh', { exact: true })).toBeVisible();
  await expect(panel.getByRole('link', { name: /2 Sm 5:5/ })).toBeVisible();
  await expect(panel.getByText('Phân bố Kinh Thánh', { exact: true })).toBeVisible();
  await expect(panel.getByText('Số câu nhắc đến', { exact: true })).toBeVisible();
  await expect(panel.getByText('Số sách nhắc đến', { exact: true })).toBeVisible();

  await expect(panel.getByText('35.2342, 31.7767')).toHaveCount(0);
  await panel.getByRole('tab', { name: 'Vị trí' }).click();
  await expect(panel.getByText('35.2342, 31.7767')).toBeVisible();
  await expect(panel.getByText('Tọa độ', { exact: true })).toBeVisible();
  await expect(panel.getByTestId('modern-identification')).toContainText('Địa danh hiện đại');
  await expect(panel.getByTestId('modern-identification')).toContainText('Giê-ru-sa-lem');
  await expect(
    panel.getByText('Độ tin cậy của vị trí', { exact: true }),
  ).toBeVisible();
  await expect(
    panel.getByTestId('location-confidence').getByText('Chắc chắn', { exact: true }),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Đóng' }).click();

  await expect(page).toHaveURL(/\/vi\/$/);
  await expect(page.getByRole('heading', { name: 'Giê-ru-sa-lem' })).toBeHidden();
  await expect(
    panel.getByRole('heading', { name: 'Danh sách địa danh' }),
  ).toBeVisible();
});

test('language switcher keeps the selected place on the English atlas', async ({ page }) => {
  await page.goto('/vi/?place=jerusalem');

  await page.getByRole('link', { name: 'English' }).click();

  await expect(page).toHaveURL(/\?place=jerusalem$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('button', { name: 'Search places' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Jerusalem' })).toBeVisible();
});

test('Vietnamese paths get the Vietnamese not-found page', async ({ page }) => {
  await page.goto('/vi/nonexistent');

  await expect(page.getByRole('heading', { name: 'Không tìm thấy trang' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await expect(page.getByRole('button', { name: 'Về Atlas' })).toHaveAttribute('href', '/vi/');
});

test('English paths get the English not-found page', async ({ page }) => {
  await page.goto('/nonexistent');

  await expect(page.getByRole('heading', { name: 'This page could not be found' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('button', { name: 'Back to Atlas' })).toHaveAttribute('href', '/');
});

test('search finds a place by an English prefix and opens its panel', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Search places' }).click();

  const dialog = page.getByRole('dialog');
  const search = dialog.getByRole('combobox');

  await search.fill('jeru');
  await dialog.getByRole('option', { name: /^Jerusalem\b/ }).click();

  await expect(page).toHaveURL(/place=jerusalem/);
  await expect(page.getByRole('heading', { name: 'Jerusalem' })).toBeVisible();
});

test('search finds an English place name in the Vietnamese atlas', async ({ page }) => {
  await page.goto('/vi/');

  await page.getByRole('button', { name: 'Tìm kiếm địa danh' }).click();

  const dialog = page.getByRole('dialog');
  const search = dialog.getByRole('combobox');

  await search.fill('jeru');
  await dialog.getByRole('option', { name: /^Giê-ru-sa-lem\b/ }).click();

  await expect(page).toHaveURL(/place=jerusalem/);
  await expect(page.getByRole('heading', { name: 'Giê-ru-sa-lem' })).toBeVisible();
});

test('search and panel handle a pending place without a map point', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Search places' }).click();

  const dialog = page.getByRole('dialog');

  await dialog.getByRole('combobox').fill('bamah');

  const result = dialog.getByRole('option', { name: /Bamah/ });

  await expect(result.getByText('Unlocated')).toBeVisible();
  await result.click();

  const panel = page.getByRole('complementary');

  await expect(page).toHaveURL(/place=bamah/);
  await expect(panel.getByRole('heading', { name: 'Bamah' })).toBeVisible();
  await expect(
    panel.getByText('This place has not been located on the map yet.'),
  ).toBeVisible();

  await panel.getByRole('tab', { name: 'References' }).click();
  await expect(panel.getByText('Ez 20:29')).toBeVisible();
});

test('command palette groups places and journeys and opens with Cmd+K', async ({ page }) => {
  await page.goto('/');

  const journeysButton = page.getByRole('button', { name: 'Journeys', exact: true });

  await expect(journeysButton).toBeEnabled();
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+k' : 'Control+k');

  const dialog = page.getByRole('dialog');

  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('Journeys', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('option')).toHaveCount(36);

  await dialog.getByRole('combobox').fill('jeru');
  await expect(dialog.getByText('Places', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('option', { name: /^Jerusalem\b/ })).toBeVisible();
  await dialog.getByRole('option', { name: /^Jerusalem\b/ }).click();

  await expect(page).toHaveURL(/place=jerusalem/);

  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+k' : 'Control+k');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('combobox').fill('exodus');
  await dialog.getByRole('option', { name: /The Exodus/ }).click();

  await expect(page).toHaveURL(/journey=exodus/);
});

test('panel groups references into per-book cards for Jerusalem', async ({ page }) => {
  await page.goto('/?place=jerusalem');

  const panel = page.getByRole('complementary');


  await panel.getByRole('tab', { name: 'References' }).click();

  const cards = [
    { name: '1 Chronicles', citations: ['1 Chr 11:4', '1 Chr 11:8'] },
    { name: 'Matthew', citations: ['Mt 2:1'] },
    { name: 'Luke', citations: ['Lk 2:22'] },
  ];

  for (const card of cards) {
    const header = panel.getByRole('button', {
      name: new RegExp(`^${card.name}\\b`),
    });

    await expect(header).toBeVisible();
    await expect(header).toHaveAttribute('aria-expanded', 'true');

    for (const citation of card.citations) {
      await expect(panel.getByText(citation, { exact: true })).toBeVisible();
    }
  }

  await expect(panel.getByText('1 Chronicles 11:4', { exact: true })).toHaveCount(0);

  for (const chapterLabel of [
    '1 Chronicles 11',
    'Matthew 2',
    'Luke 2',
  ]) {
    await expect(panel.getByText(chapterLabel, { exact: true })).toBeVisible();
  }

  const chronicles = panel.getByRole('button', { name: /^1 Chronicles\b/ });

  await chronicles.click();

  await expect(chronicles).toHaveAttribute('aria-expanded', 'false');
  await expect(panel.getByText('1 Chronicles 11', { exact: true })).toBeHidden();
  await expect(panel.getByText('1 Chr 11:4', { exact: true })).toBeHidden();
  await expect(
    panel.getByRole('button', { name: /^Luke\b/ }),
  ).toHaveAttribute('aria-expanded', 'true');

  await chronicles.click();

  await expect(chronicles).toHaveAttribute('aria-expanded', 'true');
  await expect(panel.getByText('1 Chr 11:4', { exact: true })).toBeVisible();
});

test('panel location tab lists candidates for Libnah', async ({ page }) => {
  await page.goto('/?place=libnah-1');

  const panel = page.getByRole('complementary');

  await panel.getByRole('tab', { name: 'Location' }).click();

  await expect(panel.getByText('6 alternatives', { exact: true })).toBeVisible();
  await expect(panel.getByText('Other proposals', { exact: true })).toBeVisible();

  const candidates = panel.getByTestId('candidate');
  await expect(candidates).toHaveCount(6);

  const modern = panel.getByTestId('modern-identification');
  await expect(modern).toContainText('Modern site');
  await expect(modern).toContainText('Tell Bornat');
  await expect(modern).toContainText('Medium');

  const first = candidates.first();
  const last = candidates.last();

  await expect(first.getByText('Low', { exact: true })).toBeVisible();
  await expect(first.getByTestId('candidate-confidence')).toContainText('Low');

  await expect(last).toContainText('Tell es Safi');
  await expect(last.getByTestId('candidate-confidence')).toContainText('Uncertain');
});

test('panel location tab orders other proposals by confidence', async ({ page }) => {
  await page.goto('/?place=mount-sinai');

  const panel = page.getByRole('complementary');

  await panel.getByRole('tab', { name: 'Location' }).click();
  await panel.getByTestId('other-proposals').waitFor();

  const badges = await panel.getByTestId('candidate-confidence').allInnerTexts();
  const confidenceOrder = ['High', 'Medium', 'Low', 'Uncertain'];
  const ranks = badges.map((badge) => confidenceOrder.indexOf(badge.trim()));

  expect(ranks).toEqual([...ranks].sort((left, right) => left - right));
});

test('panel location tab resolves the modern identification for Jericho', async ({ page }) => {
  await page.goto('/?place=jericho-1');

  const panel = page.getByRole('complementary');

  await panel.getByRole('tab', { name: 'Location' }).click();

  const modernIdentification = panel.getByTestId('modern-identification');
  const candidate = panel.getByTestId('candidate');

  await expect(modernIdentification.getByText('Modern site', { exact: true })).toBeVisible();
  await expect(modernIdentification).toContainText('Tell es Sultan');
  await expect(modernIdentification).toContainText('High');
  await expect(modernIdentification.getByTestId('modern-photo')).toHaveCount(0);

  await expect(candidate).toHaveCount(0);
  await expect(panel.getByText('Other proposals', { exact: true })).toHaveCount(0);

  const sectionOrder = await panel
    .locator('[data-testid="location-confidence"], [data-testid="location-coordinates"]')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-testid')));

  expect(sectionOrder).toEqual(['location-confidence', 'location-coordinates']);
});

test('overview shows stats and the modern site photo card', async ({ page }) => {
  await page.goto('/?place=jericho-1');

  const panel = page.getByRole('complementary');
  const card = panel.getByTestId('overview-modern-site');

  await expect(card).toBeVisible();
  await expect(panel.getByTestId('stat-references')).toContainText('Verses referenced');
  await expect(panel.getByTestId('stat-books')).toContainText('Books referenced');
  await expect(card.getByTestId('modern-photo').locator('img')).toHaveAttribute(
    'src',
    /geo\/images\/512\//u,
  );
  await expect(card).toContainText('Modern site');
  await expect(card).toContainText('Tell es Sultan');
  await expect(card).toContainText('High confidence');
  await expect(card.getByRole('link', { name: /Wikimedia Commons/u })).toHaveAttribute(
    'href',
    /commons\.wikimedia\.org/u,
  );

  const order = await panel
    .locator('[data-testid="stat-references"], [data-testid="overview-modern-site"], [data-testid="biblical-context"]')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-testid')));
  expect(order).toEqual(['stat-references', 'overview-modern-site', 'biblical-context']);

  const pageScroll = await page.evaluate(() => {
    window.scrollTo(0, 500);
    return window.scrollY;
  });
  expect(pageScroll).toBe(0);

  await card.click();
  await expect(panel.getByRole('tab', { name: 'Location' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(panel.getByTestId('modern-identification')).toBeVisible();
  await expect(panel.getByTestId('stat-references')).toHaveCount(0);
});

test('panel location tab exposes identification and scoring accordions', async ({ page }) => {
  await page.goto('/?place=ur-1');

  const panel = page.getByRole('complementary');

  await panel.getByRole('tab', { name: 'Location' }).click();

  const scrollArea = panel.getByTestId('place-panel-scroll');
  const tabs = panel.getByTestId('place-panel-tabs');
  const widthBefore = await scrollArea.evaluate((element) => element.clientWidth);
  await expect(scrollArea).toHaveCSS('scrollbar-gutter', 'stable');
  await expect(scrollArea.getByTestId('stat-references')).toHaveCount(0);
  await expect(tabs).toBeVisible();
  await expect(scrollArea.getByTestId('place-panel-tabs')).toHaveCount(0);

  const chosenTrigger = panel.getByRole('button', {
    name: 'How this location was chosen',
  });
  const chosen = panel.getByTestId('location-chosen');

  await expect(chosenTrigger).toHaveAttribute('aria-expanded', 'false');
  await chosenTrigger.click();
  await expect(chosenTrigger).toHaveAttribute('aria-expanded', 'true');
  await expect(chosen.getByText('Identification chain', { exact: true })).toBeVisible();
  await expect(chosen.getByText('Identification score 703', { exact: true })).toBeVisible();
  await expect(chosen.getByText('About 5 m', { exact: true })).toBeVisible();
  await expect(chosen.getByRole('link', { name: 'OpenBible' })).toBeVisible();

  const scoringTrigger = panel.getByRole('button', {
    name: 'Confidence & source scoring',
  });
  const scoring = panel.getByTestId('location-scoring');

  await scoringTrigger.click();
  await expect(scoringTrigger).toHaveAttribute('aria-expanded', 'true');
  await expect(scoring.getByText('Urfa', { exact: true })).toBeVisible();
  await expect(scoring.getByText('53', { exact: true })).toBeVisible();
  await expect(scoring.getByText('Bayburt', { exact: true })).toBeVisible();
  await expect(scoring.getByText('22', { exact: true })).toBeVisible();

  expect(await scrollArea.evaluate((element) => element.clientWidth)).toBe(widthBefore);
});

test('panel location tab separates the primary identification from other proposals', async ({ page }) => {
  await page.goto('/?place=ur-1');

  const panel = page.getByRole('complementary');

  await panel.getByRole('tab', { name: 'Location' }).click();

  const primary = panel.getByTestId('modern-identification');
  const proposals = panel.getByTestId('other-proposals');

  await expect(primary).toContainText('Tell el Muqayyar');
  await expect(primary).toContainText('Highest-scored of 4 candidates.');
  await expect(proposals).toBeVisible();
  await expect(proposals.getByText('3 alternatives', { exact: true })).toBeVisible();
  await expect(proposals.getByTestId('candidate')).toHaveCount(3);
  await expect(proposals).toContainText('Urfa');
  await expect(proposals).toContainText('Bayburt');
  await expect(proposals).toContainText('Urartu');
});

test('choosing a shared map point place returns to the chooser on back @map', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto('/?place=tarshish-1');

  await waitForMapReady(page);

  const panel = page.getByRole('complementary');

  await expect(panel.getByRole('heading', { name: 'Tarshish' })).toBeVisible();
  await expect(page.getByText('30 km', { exact: true })).toBeVisible({
    timeout: MAP_READY_TIMEOUT,
  });

  const ping = page.getByTestId('selected-ping');

  await expect(ping).toBeVisible({ timeout: MAP_READY_TIMEOUT });
  await waitForPingSettled(ping);

  const zoomIn = page.getByRole('button', { name: 'Zoom in' });
  const { maxZoom } = await getMapMetrics(page);

  await jumpMap(page, { zoom: maxZoom });

  await expect(zoomIn).toHaveAttribute('aria-disabled', 'true');
  await waitForPingSettled(ping);

  const map = page.getByTestId('map-canvas');
  const box = await map.boundingBox();
  const pingBox = await ping.boundingBox();

  expect(box).not.toBeNull();
  expect(pingBox).not.toBeNull();

  if (!box || !pingBox) {
    return;
  }

  await map.click({
    position: {
      x: (pingBox.x - box.x) + (pingBox.width / 2),
      y: (pingBox.y - box.y) + (pingBox.height / 2),
    },
  });

  const chooser = panel.getByTestId('same-point-panel');

  await expect(chooser).toBeVisible();

  const rows = chooser.getByTestId('same-point-row');

  await expect(rows).toHaveCount(3);
  await expect(rows.filter({ hasText: 'Tarshish' })).toHaveCount(2);
  await expect(rows.filter({ hasText: 'Tartessos' })).toHaveCount(1);

  await rows.filter({ hasText: 'Tartessos' }).click();

  await expect(page).toHaveURL(/place=tartessos/);
  await expect(panel.getByRole('heading', { name: 'Tartessos' })).toBeVisible();
  await expect(panel.getByRole('button', { name: 'Close' })).toHaveCount(0);

  await panel.getByRole('button', { name: 'Back to 3 places' }).click();

  await expect(page).not.toHaveURL(/place=/);
  await expect(chooser).toBeVisible();

  await chooser.getByRole('button', { name: 'Close' }).click();

  await expect(panel.getByRole('heading', { name: 'Place list' })).toBeVisible();
});

test('journey menu lists each journey with its route summary', async ({ page }) => {
  await page.goto('/');

  const journeysButton = page.getByRole('button', { name: 'Journeys', exact: true });
  await expect(journeysButton).toBeEnabled();
  await journeysButton.click();

  const heading = page.getByRole('heading', { name: 'Choose a journey' });

  await expect(heading).toBeVisible();
  await expect(heading).toHaveCSS('font-family', /Literata|literata/i);

  await expect(page.getByRole('button', { name: /All places/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /The Exodus/ }))
    .toContainText('Rameses → Jericho · 3 stops');
  await expect(page.getByRole('button', { name: /Paul's First Missionary Journey/ }))
    .toContainText('Antioch → Derbe · 9 stops');

  const exodusName = page
    .getByRole('button', { name: /The Exodus/ })
    .getByText('The Exodus', { exact: true });

  await expect(exodusName).toHaveCSS('font-family', /Be Vietnam Pro|beVietnamPro|be-vietnam-pro/i);
  await expect(exodusName).not.toHaveCSS('font-family', /Literata/i);
});

test('Vietnamese journey menu keeps Literata on the heading only', async ({ page }) => {
  await page.goto('/vi/');

  await page.getByRole('button', { name: 'Hành trình', exact: true }).click();

  const heading = page.getByRole('heading', { name: 'Chọn hành trình' });

  await expect(heading).toHaveCSS('font-family', /Literata|literata/i);

  const journeyName = page
    .getByRole('button', { name: /Cuộc xuất hành/ })
    .getByText('Cuộc xuất hành', { exact: true });

  await expect(journeyName).toHaveCSS('font-family', /Be Vietnam Pro|beVietnamPro|be-vietnam-pro/i);
  await expect(journeyName).not.toHaveCSS('font-family', /Literata/i);
});

test('journey selection filters the map, counts stops and searches globally', async ({ page }) => {
  await page.goto('/');

  const journeysButton = page.getByRole('button', { name: 'Journeys', exact: true });
  await expect(journeysButton).toBeEnabled();
  await journeysButton.click();
  await page.getByRole('button', { name: /The Exodus/ }).click();

  await expect(page).toHaveURL(/journey=exodus/);
  await expect(page.getByTestId('map-canvas')).toBeVisible();
  await expect(page.getByText('3 journey stops', { exact: true })).toBeVisible();

  const globalTrigger = page.getByRole('button', { name: 'Search places' });

  await expect(globalTrigger).toHaveAttribute('aria-expanded', 'false');
  await globalTrigger.click();

  const searchDialog = page.getByRole('dialog');
  const globalSearch = searchDialog.getByRole('combobox');

  await expect(searchDialog.getByRole('option')).toHaveCount(36);
  await globalSearch.fill('rome');
  await expect(searchDialog.getByRole('option', { name: /^Rome\b/ })).toBeVisible();
  await globalSearch.fill('jer');
  await expect(searchDialog.getByRole('option', { name: /^Jericho\b/ }).first()).toBeVisible();
  await expect(searchDialog.getByRole('option', { name: /^Jerusalem\b/ })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(searchDialog).toBeHidden();

  const panel = page.getByRole('complementary');

  await panel.getByRole('button', { name: 'Close' }).click();
  await expect(panel.getByRole('heading', { name: 'The Exodus' })).toBeVisible();
  await expect(panel.getByTestId('place-list-close')).toBeVisible();
  await panel.getByTestId('place-list-close').click();

  await expect(panel.getByRole('heading', { name: 'Place list' })).toBeVisible();
  await expect(page).not.toHaveURL(/journey=/, { timeout: 10_000 });
  await expect(page).not.toHaveURL(/place=/);
  await expect(page.getByText('1,335 places')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Search places' })).toBeVisible();
});

test('selecting a journey opens its first stop with stop context and guide', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/');

  const journeysButton = page.getByRole('button', { name: 'Journeys', exact: true });
  await expect(journeysButton).toBeEnabled();
  await journeysButton.click();
  await page.getByRole('button', { name: /Paul's First Missionary Journey/ }).click();

  await expect(page).toHaveURL(/journey=paul-first-journey/, {
    timeout: NAVIGATION_TIMEOUT,
  });
  await expect(page).toHaveURL(/place=antioch-1/, { timeout: NAVIGATION_TIMEOUT });

  const panel = page.getByRole('complementary');
  const guide = panel.getByTestId('journey-guide');

  await expect(panel.getByRole('heading', { name: 'Antioch' })).toBeVisible();
  await expect(panel.getByText('Stop 1', { exact: true })).toBeVisible();
  await expect(guide).toBeVisible();
  await expect(guide.getByText('Journey guide', { exact: true })).toBeVisible();
  await expect(guide.getByText('Paul\'s First Missionary Journey', { exact: true })).toBeVisible();
  await expect(guide.getByText('1 of 9 journey stops')).toBeVisible();

  const previous = guide.getByRole('button', { name: 'Previous' });
  const next = guide.getByRole('button', { name: 'Next' });

  await expect(previous).toBeDisabled();
  await expect(next).toBeEnabled();

  await next.click();

  await expect(page).toHaveURL(/place=seleucia/, { timeout: NAVIGATION_TIMEOUT });
  await expect(panel.getByRole('heading', { name: 'Seleucia' })).toBeVisible();
  await expect(panel.getByText('Stop 2', { exact: true })).toBeVisible();
  await expect(guide.getByText('2 of 9 journey stops')).toBeVisible();

  await panel.getByRole('tab', { name: 'References' }).click();
  await expect(guide).toBeVisible();
  await expect(guide.getByText('2 of 9 journey stops')).toBeVisible();

  await panel.getByRole('tab', { name: 'Location' }).click();
  await expect(guide).toBeVisible();
  await expect(guide.getByText('2 of 9 journey stops')).toBeVisible();

  await activateTab(panel.getByRole('tab', { name: 'Overview' }));
  await expect(panel.getByRole('tab', { name: 'Overview' }))
    .toHaveAttribute('aria-selected', 'true');
  await previous.click();

  await expect(page).toHaveURL(/place=antioch-1/, { timeout: NAVIGATION_TIMEOUT });
  await expect(panel.getByRole('heading', { name: 'Antioch' })).toBeVisible();
  await expect(panel.getByText('Stop 1', { exact: true })).toBeVisible();
});

test('journey guide disables Next at the last stop', async ({ page }) => {
  await page.goto('/?journey=paul-rome&place=rome');

  const panel = page.getByRole('complementary');
  const guide = panel.getByTestId('journey-guide');

  await expect(panel.getByRole('heading', { name: 'Rome' })).toBeVisible();
  await expect(panel.getByText('Stop 8', { exact: true })).toBeVisible();
  await expect(guide.getByText('8 of 8 journey stops')).toBeVisible();
  await expect(guide.getByRole('button', { name: 'Next' })).toBeDisabled();
  await expect(guide.getByRole('button', { name: 'Previous' })).toBeEnabled();
});

test('closing the journey from the place list clears journey and place', async ({ page }) => {
  await page.goto('/?journey=paul-first-journey&place=seleucia');

  const panel = page.getByRole('complementary');

  await expect(panel.getByTestId('journey-guide')).toBeVisible();
  await expect(panel.getByText('Stop 2', { exact: true })).toBeVisible();

  await panel.getByRole('button', { name: 'Close' }).click();

  await expect(page).not.toHaveURL(/place=/);
  await expect(page).toHaveURL(/journey=paul-first-journey/);
  await expect(panel.getByRole('heading', { name: 'Paul\'s First Missionary Journey' })).toBeVisible();
  await expect(panel.getByText('Journey', { exact: true })).toBeVisible();
  await expect(panel.getByTestId('place-list-close')).toBeVisible();

  await panel.getByTestId('place-list-close').click();

  await expect(page).not.toHaveURL(/journey=/);
  await expect(page).not.toHaveURL(/place=/);
  await expect(panel.getByRole('heading', { name: 'Place list' })).toBeVisible();
  await expect(page.getByTestId('map-count')).toHaveText('1,335 places');
});

test('Vietnamese journey stop and guide copy is localized', async ({ page }) => {
  await page.goto('/vi/');

  const journeysButton = page.getByRole('button', { name: 'Hành trình', exact: true });
  await expect(journeysButton).toBeEnabled();
  await journeysButton.click();
  await page.getByRole('button', { name: /Hành trình truyền giáo thứ nhất của Phao-lô/ }).click();

  await expect(page).toHaveURL(/journey=paul-first-journey/, {
    timeout: NAVIGATION_TIMEOUT,
  });
  await expect(page).toHaveURL(/place=antioch-1/, { timeout: NAVIGATION_TIMEOUT });

  const panel = page.getByRole('complementary');
  const guide = panel.getByTestId('journey-guide');

  await expect(panel.getByRole('heading', { name: 'An-ti-ô-khi-a' })).toBeVisible();
  await expect(panel.getByText('Điểm dừng 1', { exact: true })).toBeVisible();
  await expect(guide.getByText('Hướng dẫn hành trình', { exact: true })).toBeVisible();
  await expect(
    guide.getByText('1 trong 9 điểm dừng hành trình'),
  ).toBeVisible();
  await expect(guide.getByRole('button', { name: 'Trước' })).toBeDisabled();

  await guide.getByRole('button', { name: 'Tiếp' }).click();

  await expect(page).toHaveURL(/place=seleucia/, { timeout: NAVIGATION_TIMEOUT });
  await expect(panel.getByRole('heading', { name: 'Xê-lêu-ki-a' })).toBeVisible();
  await expect(panel.getByText('Điểm dừng 2', { exact: true })).toBeVisible();
  await expect(
    guide.getByText('2 trong 9 điểm dừng hành trình'),
  ).toBeVisible();
});

test('journey guide fits the mobile sheet without horizontal scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?journey=paul-first-journey&place=antioch-1');

  const guide = page.locator('[data-testid="journey-guide"]:visible');

  await expect(guide).toBeVisible();
  await expect(guide.getByText('Journey guide', { exact: true })).toBeVisible();

  const hasOverflow = await guide.evaluate(
    (element) => element.scrollWidth > element.clientWidth + 1,
  );

  expect(hasOverflow).toBe(false);
});

test('filter panel exposes facet fields and closes with its close button', async ({ page }) => {
  await page.goto('/');

  const filtersButton = page.getByRole('button', { name: /^Filters/ });
  await expect(filtersButton).toBeEnabled();
  await filtersButton.click();

  const dialog = page.getByRole('dialog', { name: 'Filters' });
  await expect(dialog).toBeVisible();

  const buttons = dialog.getByRole('button');

  for (const label of [
    'High',
    'Medium',
    'Low',
    'Unknown',
    'Old Testament',
    'New Testament',
  ]) {
    const chip = buttons.filter({ hasText: new RegExp(`^${label}$`) });

    await expect(chip).toBeVisible();
    await expect(chip).toHaveText(label);
  }

  for (const group of ['Testament', 'Location confidence']) {
    const chip = dialog
      .getByRole('group', { name: group })
      .getByRole('button', { name: 'All', exact: true });

    await expect(chip).toBeVisible();
    await expect(chip).toHaveText('All');
  }

  const placeTypes = dialog.getByRole('combobox', { name: 'Place types' });
  await expect(placeTypes).toBeVisible();
  await expect(placeTypes).toHaveAttribute('placeholder', 'All');
  await placeTypes.click();
  await expect(page.getByRole('option', { name: /^Settlement 920 places/ })).toBeVisible();
  await expect(page.getByRole('option', { name: /^Gate 26 places/ })).toBeVisible();
  await placeTypes.press('Escape');

  await expect(dialog.getByRole('button', { name: /^Show 1,335 places/ })).toBeVisible();

  await dialog.getByRole('combobox', { name: 'Book' }).click();
  await expect(page.getByRole('option', { name: /^All Bible books/ })).toContainText('1,335 places');
  await expect(page.getByRole('option', { name: /^Matthew/ })).toContainText('38 places');
  await dialog.getByRole('combobox', { name: 'Book' }).press('Escape');

  await dialog.getByRole('button', { name: 'Close filters' }).click();

  await expect(dialog).toBeHidden();
});

test('applying a category filters the map and shows a removable chip', async ({ page }) => {
  await page.goto('/');

  const filtersButton = page.getByRole('button', { name: /^Filters/ });
  await expect(filtersButton).toBeEnabled();
  await filtersButton.click();

  const dialog = page.getByRole('dialog', { name: 'Filters' });
  await expect(dialog).toBeVisible();

  await selectPlaceTypes(dialog, 'Gate');

  const showButton = dialog.getByRole('button', { name: /^Show 26 places/ });
  await expect(showButton).toBeEnabled();
  await showButton.click();

  await expect(page).toHaveURL(/type=gate/);
  await expect(dialog).toBeHidden();

  const chips = page.getByRole('group', { name: 'Active filters' });
  await expect(chips).toBeVisible();
  await expect(chips.getByTestId('filter-chip')).toHaveCount(1);
  await expect(chips.getByTestId('filter-chip')).toContainText('Gate');
  await expect(chips.getByTestId('filter-chip')).toContainText('Place types');
  await expect(filtersButton).toHaveAccessibleName(/^Filters\b.*\b1\b/);

  await chips.getByRole('button', { name: 'Remove Place types' }).click();

  await expect(page).not.toHaveURL(/type=/);
  await expect(chips).toHaveCount(0);

  const mapCount = page.getByTestId('map-count');
  await expect(mapCount).toHaveText('1,335 places');
});

test('applying a category and confidence combines both filters', async ({ page }) => {
  await page.goto('/');

  const filtersButton = page.getByRole('button', { name: /^Filters/ });
  await expect(filtersButton).toBeEnabled();
  await filtersButton.click();

  const dialog = page.getByRole('dialog', { name: 'Filters' });
  await expect(dialog).toBeVisible();

  await selectPlaceTypes(dialog, 'Settlement');
  await dialog.getByRole('button', { name: /^Medium/ }).click();

  const showButton = dialog.getByRole('button', { name: /^Show 291 places/ });
  await expect(showButton).toBeEnabled();
  await showButton.click();

  await expect(page).toHaveURL(/type=settlement/);
  await expect(page).toHaveURL(/confidence=medium/);
  await expect(dialog).toBeHidden();

  const chips = page.getByRole('group', { name: 'Active filters' });
  await expect(chips.getByTestId('filter-chip')).toHaveCount(2);
  await expect(chips.getByTestId('filter-chip').filter({ hasText: 'Settlement' })).toBeVisible();
  await expect(chips.getByTestId('filter-chip').filter({ hasText: 'Medium' })).toBeVisible();
  await expect(filtersButton).toHaveAccessibleName(/^Filters\b.*\b2\b/);

  const mapCount = page.getByTestId('map-count');
  await expect(mapCount).toHaveText('291 places');
});

test('selecting a book filters places and shows a book chip', async ({ page }) => {
  await page.goto('/');

  const filtersButton = page.getByRole('button', { name: /^Filters/ });
  await expect(filtersButton).toBeEnabled();
  await filtersButton.click();

  const dialog = page.getByRole('dialog', { name: 'Filters' });
  await expect(dialog).toBeVisible();

  const book = dialog.getByRole('combobox', { name: 'Book' });
  await book.click();
  await book.fill('genesis');
  await expect(page.getByRole('option')).toHaveCount(1);
  await expect(page.getByRole('option', { name: /^Genesis/ })).toBeVisible();
  await expect(page.getByRole('option', { name: /^Exodus/ })).toHaveCount(0);
  await book.fill('matthew');
  await page.getByRole('option', { name: /^Matthew/ }).click();

  const showButton = dialog.getByRole('button', { name: /^Show 38 places/ });
  await expect(showButton).toBeEnabled();
  await showButton.click();

  await expect(page).toHaveURL(/book=matthew/, { timeout: 10_000 });
  await expect(dialog).toBeHidden();

  const chips = page.getByRole('group', { name: 'Active filters' });
  await expect(chips.getByTestId('filter-chip').filter({ hasText: 'Matthew' })).toBeVisible();
  await expect(chips.getByTestId('filter-chip').filter({ hasText: 'Book' })).toBeVisible();
});

test('testament and category filters combine into a single place result', async ({ page }) => {
  await page.goto('/');

  const filtersButton = page.getByRole('button', { name: /^Filters/ });
  await expect(filtersButton).toBeEnabled();
  await filtersButton.click();

  const dialog = page.getByRole('dialog', { name: 'Filters' });
  await expect(dialog).toBeVisible();

  await dialog.getByRole('button', { name: /^Old Testament/ }).click();
  await selectPlaceTypes(dialog, 'Gate');

  const showButton = dialog.getByRole('button', { name: /^Show 25 places/ });
  await expect(showButton).toBeEnabled();
  await showButton.click();

  await expect(page).toHaveURL(/testament=old/);
  await expect(page).toHaveURL(/type=gate/);
  await expect(dialog).toBeHidden();

  const chips = page.getByRole('group', { name: 'Active filters' });
  await expect(chips.getByTestId('filter-chip').filter({ hasText: 'Old Testament' })).toBeVisible();
  await expect(chips.getByTestId('filter-chip').filter({ hasText: 'Gate' })).toBeVisible();

  const mapCount = page.getByTestId('map-count');
  await expect(mapCount).toHaveText('25 places');
});

test('applying filters clears a selected place that no longer matches', async ({ page }) => {
  await page.goto('/?place=jerusalem');

  await expect(page.getByRole('heading', { name: 'Jerusalem' })).toBeVisible();

  const filtersButton = page.getByRole('button', { name: /^Filters/ });
  await expect(filtersButton).toBeEnabled();
  await filtersButton.click();

  const dialog = page.getByRole('dialog', { name: 'Filters' });
  await expect(dialog).toBeVisible();

  await selectPlaceTypes(dialog, 'Region');

  const showButton = dialog.getByRole('button', { name: /^Show 186 places/ });
  await expect(showButton).toBeEnabled();
  await showButton.click();

  await expect(page).not.toHaveURL(/place=/);
  await expect(page.getByRole('heading', { name: 'Jerusalem' })).toHaveCount(0);

  const chips = page.getByRole('group', { name: 'Active filters' });
  await expect(chips.getByTestId('filter-chip').filter({ hasText: 'Region' })).toBeVisible();

  const mapCount = page.getByTestId('map-count');
  await expect(mapCount).toHaveText('186 places');
});

test('filter panel reset only clears the draft until Show is pressed', async ({ page }) => {
  await page.goto('/?type=gate');

  const mapCount = page.getByTestId('map-count');
  await expect(mapCount).toHaveText('26 places');

  const filtersButton = page.getByRole('button', { name: /^Filters/ });
  await expect(filtersButton).toBeEnabled();
  await filtersButton.click();

  const dialog = page.getByRole('dialog', { name: 'Filters' });
  await expect(dialog).toBeVisible();

  const typeChips = dialog.locator('[data-slot="combobox-chip"]');
  await expect(typeChips).toHaveCount(1);

  await dialog.getByRole('button', { name: 'Reset filters' }).click();

  await expect(dialog).toBeVisible();
  await expect(typeChips).toHaveCount(0);
  await expect(page).toHaveURL(/type=gate/);
  await expect(mapCount).toHaveText('26 places');

  const showButton = dialog.getByRole('button', { name: /^Show 1,335 places/ });
  await expect(showButton).toBeEnabled();
  await showButton.click();

  await expect(page).not.toHaveURL(/type=/);
  await expect(dialog).toBeHidden();
  await expect(mapCount).toHaveText('1,335 places');
});

test('filter panel fits the mobile viewport without horizontal scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const filtersButton = page.getByRole('button', { name: /^Filters/ });
  await expect(filtersButton).toBeEnabled();
  await filtersButton.click();

  const dialog = page.getByRole('dialog', { name: 'Filters' });
  await expect(dialog).toBeVisible();

  const hasOverflow = await dialog.evaluate(
    (element) => element.scrollWidth > element.clientWidth + 1,
  );

  expect(hasOverflow).toBe(false);

  await expect(dialog.getByRole('button', { name: 'Close filters' })).toBeVisible();
  await dialog.getByRole('button', { name: 'Close filters' }).click();
  await expect(dialog).toBeHidden();

  const pageHasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );

  expect(pageHasOverflow).toBe(false);
});

test('a Vietnamese browser lands on the Vietnamese atlas', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, locale: 'vi-VN' });
  const page = await context.newPage();

  await page.goto('/?place=rome');

  await expect(page).toHaveURL(/\/vi\/\?place=rome$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');

  await context.close();
});

test('an unsupported browser language keeps the English default', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, locale: 'fr-FR' });
  const page = await context.newPage();

  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect(new URL(page.url()).pathname).toBe('/');

  await context.close();
});

test('an explicit language choice overrides browser detection', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, locale: 'vi-VN' });
  const page = await context.newPage();

  await page.goto('/vi/');
  await page.getByRole('link', { name: 'English' }).click();

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect(new URL(page.url()).pathname).toBe('/');
  expect((await context.cookies()).find((cookie) => cookie.name === 'NEXT_LOCALE')?.value).toBe('en');

  await page.goto('/');
  // Give the detection effect time to run; the stored preference must keep the page in English.
  await page.waitForTimeout(1000);

  expect(new URL(page.url()).pathname).toBe('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await context.close();
});

test('about opens in a header sheet without leaving the atlas', async ({ page }) => {
  await page.goto('/');

  const trigger = page.getByRole('button', { name: 'About Atlas' });

  await expect(trigger).toBeVisible();
  await trigger.click();

  const dialog = page.getByRole('dialog');

  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'About Atlas' })).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'OpenBible.info Bible Geocoding Data' })).toBeVisible();
  expect(new URL(page.url()).pathname).toBe('/');

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  expect(new URL(page.url()).pathname).toBe('/');

  await page.goto('/vi/');

  const viTrigger = page.getByRole('button', { name: 'Giới thiệu Atlas' });

  await expect(viTrigger).toBeVisible();
  await viTrigger.click();

  const viDialog = page.getByRole('dialog');

  await expect(viDialog).toBeVisible();
  await expect(viDialog.getByRole('heading', { name: 'Giới thiệu Atlas' })).toBeVisible();
  await expect(viDialog.getByRole('heading', { name: /OpenBible\.info/ })).toBeVisible();
  expect(new URL(page.url()).pathname).toBe('/vi/');

  await page.keyboard.press('Escape');
  await expect(viDialog).toBeHidden();
  expect(new URL(page.url()).pathname).toBe('/vi/');
});
