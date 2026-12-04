import { expect, test } from '@playwright/test';

test('English atlas defaults to the place list without selecting a place', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('link', { name: /Elora/ })).toBeVisible();
  await expect(page.getByTestId('atlas-map')).toBeVisible();
  await expect(page.getByTestId('map-count')).toHaveText('58 places');
  await expect(page).not.toHaveURL(/place=/);

  const panel = page.getByRole('complementary');

  await expect(panel.getByRole('heading', { name: 'Place list' })).toBeVisible();
  await expect(panel.getByTestId('place-list-row')).toHaveCount(58);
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
  await expect(panel.getByText('58 places')).toHaveCount(0);
});

test('place list sorts by most references and by name', async ({ page }) => {
  await page.goto('/');

  const panel = page.getByRole('complementary');
  const rows = panel.getByTestId('place-list-row');

  await expect(rows).toHaveCount(58);
  await expect(rows.first()).toContainText('Jerusalem');
  await expect(rows.first()).toContainText('12');
  await expect(rows.first()).toContainText('references');

  await panel.getByRole('button', { name: /Most references/ }).click();
  await page.getByRole('menuitem', { name: 'Name, A–Z' }).click();

  await expect(rows.first()).toContainText('Alexandretta');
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

test('atlas hydrates without hydration warnings', async ({ page }) => {
  const hydrationErrors: string[] = [];

  page.on('console', (message) => {
    if (message.type() === 'error' && /hydrated but some attributes|hydration-mismatch/i.test(message.text())) {
      hydrationErrors.push(message.text());
    }
  });

  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Journeys', exact: true })).toBeEnabled();
  await expect(page.getByTestId('atlas-map')).toBeVisible();

  expect(hydrationErrors).toEqual([]);
});

test('English place panel shows the editorial header and stats on /', async ({ page }) => {
  await page.goto('/?place=jerusalem');

  const panel = page.getByRole('complementary');
  const heading = page.getByRole('heading', { name: 'Jerusalem' });

  await expect(heading).toBeVisible();
  await expect(heading).toHaveCSS('font-family', /Literata|literata/i);
  await expect(panel.getByText('City', { exact: true })).toBeVisible();
  await expect(panel.getByText('Old & New Testament', { exact: true })).toBeVisible();

  const referencesStat = panel.getByTestId('stat-references');
  const booksStat = panel.getByTestId('stat-books');

  await expect(referencesStat).toContainText('12');
  await expect(referencesStat).toContainText('Verse References');
  await expect(booksStat).toContainText('9');
  await expect(booksStat).toContainText('Bible Books');

  await expect(panel.getByText('The Holy Sepulchre', { exact: true })).toBeVisible();
  await expect(
    panel.getByText('Illustrative seed data — not a verified gazetteer.'),
  ).toBeVisible();

  await expect(panel.getByText('35.2137, 31.7683')).toHaveCount(0);
  await expect(panel.getByText('Coordinates', { exact: true })).toHaveCount(0);

  await panel.getByRole('tab', { name: 'Location' }).click();

  await expect(panel.getByText('35.2137, 31.7683')).toBeVisible();
  await expect(panel.getByText('Coordinates', { exact: true })).toBeVisible();
  await expect(panel.getByText('Status', { exact: true }).first()).toBeVisible();
  await expect(panel.getByText('Confidence', { exact: true }).first()).toBeVisible();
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
  await expect(panel.getByText('Mt 2:1-12', { exact: true })).toHaveCSS(
    'font-family',
    /Literata|literata/i,
  );

  await panel.getByRole('tab', { name: 'Location' }).click();
  await expect(panel.getByText('35.2137, 31.7683')).toHaveCSS(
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
  await expect(panel.getByText('Thành phố', { exact: true })).toHaveCSS(
    'font-family',
    /Be Vietnam Pro|beVietnamPro|be-vietnam-pro/i,
  );
});

test('Vietnamese reference badges use localized abbreviations while chapter labels stay full', async ({ page }) => {
  await page.goto('/vi/?place=jerusalem');

  const panel = page.getByRole('complementary');

  await panel.getByRole('tab', { name: 'Tham chiếu' }).click();

  for (const citation of [
    '1 V 6:1-2',
    '2 V 25:8-10',
    'Mt 2:1-12',
    'Mt 27:33-37',
    'Lc 2:22-38',
    'Lc 24:1-12',
    'Cv 2:1-4',
  ]) {
    await expect(panel.getByText(citation, { exact: true })).toBeVisible();
  }

  for (const chapterLabel of [
    '1 Các Vua 6',
    '2 Các Vua 25',
    'Mát-thêu 2',
    'Lu-ca 2',
    'Công Vụ Tông Đồ 2',
  ]) {
    await expect(panel.getByText(chapterLabel, { exact: true })).toBeVisible();
  }
});

test('selected place shows an animated ping overlay', async ({ page }) => {
  await page.goto('/?place=thessalonica');

  await expect(page.getByTestId('selected-ping')).toBeVisible();

  const initial = await page.getByTestId('selected-ping').evaluate(
    (element) => element.style.transform,
  );

  await page.getByRole('button', { name: 'Zoom out' }).click();
  await expect(page.getByTestId('selected-ping')).not.toHaveCSS('transform', initial);
});

test('selected place is URL-driven and can be closed on /vi/', async ({ page }) => {
  await page.goto('/vi/?place=jerusalem');

  const panel = page.getByRole('complementary');

  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await expect(page.getByRole('heading', { name: 'Giê-ru-sa-lem' })).toBeVisible();
  await expect(panel.getByText('Thành phố', { exact: true })).toBeVisible();
  await expect(panel.getByText('Cựu & Tân Ước', { exact: true })).toBeVisible();
  await expect(panel.getByText('Tham chiếu Kinh Thánh')).toBeVisible();
  await expect(panel.getByText('Sách Kinh Thánh')).toBeVisible();
  await expect(panel.getByText('Độ tin cậy cao').first()).toBeVisible();
  await expect(
    panel.getByText('Dữ liệu mẫu minh họa — chưa phải bản đồ địa lý đã kiểm chứng.'),
  ).toBeVisible();

  await expect(panel.getByText('35.2137, 31.7683')).toHaveCount(0);
  await panel.getByRole('tab', { name: 'Vị trí' }).click();
  await expect(panel.getByText('35.2137, 31.7683')).toBeVisible();
  await expect(panel.getByText('Tọa độ', { exact: true })).toBeVisible();
  await expect(panel.getByTestId('modern-identification')).toContainText('Nhận diện hiện đại');
  await expect(panel.getByTestId('modern-identification')).toContainText('Giê-ru-sa-lem');
  await expect(panel.getByText('Độ tin cậy', { exact: true })).toBeVisible();
  await expect(panel.getByTestId('candidate-confidence')).toHaveText('Cao');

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
  await expect(page.getByRole('button', { name: 'Về Elora' })).toHaveAttribute('href', '/vi/');
});

test('English paths get the English not-found page', async ({ page }) => {
  await page.goto('/nonexistent');

  await expect(page.getByRole('heading', { name: 'This page could not be found' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('button', { name: 'Back to Elora' })).toHaveAttribute('href', '/');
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

test('search matches unaccented Vietnamese names', async ({ page }) => {
  await page.goto('/vi/');

  await page.getByRole('button', { name: 'Tìm kiếm địa danh' }).click();

  const dialog = page.getByRole('dialog');
  const search = dialog.getByRole('combobox');

  await search.fill('gie-ru');
  await dialog.getByRole('option', { name: /^Giê-ru-sa-lem\b/ }).click();

  await expect(page).toHaveURL(/place=jerusalem/);
  await expect(page.getByRole('heading', { name: 'Giê-ru-sa-lem' })).toBeVisible();
});

test('search and panel handle a pending place without a map point', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Search places' }).click();

  const dialog = page.getByRole('dialog');

  await dialog.getByRole('combobox').fill('eden');

  const result = dialog.getByRole('option', { name: /Eden/ });

  await expect(result.getByText('Unlocated')).toBeVisible();
  await result.click();

  const panel = page.getByRole('complementary');

  await expect(page).toHaveURL(/place=eden/);
  await expect(panel.getByRole('heading', { name: 'Eden' })).toBeVisible();
  await expect(
    panel.getByText('This place has not been located on the map yet.'),
  ).toBeVisible();

  await panel.getByRole('tab', { name: 'References' }).click();
  await expect(panel.getByText('Gn 2:10-14')).toBeVisible();
});

test('command palette groups places and journeys and opens with Cmd+K', async ({ page }) => {
  await page.goto('/');

  const journeysButton = page.getByRole('button', { name: 'Journeys', exact: true });

  await expect(journeysButton).toBeEnabled();
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+k' : 'Control+k');

  const dialog = page.getByRole('dialog');

  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('Journeys', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('option')).toHaveCount(25);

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

  await expect(panel.getByText('The Holy Sepulchre', { exact: true })).toBeVisible();

  await panel.getByRole('tab', { name: 'References' }).click();

  const cards = [
    { name: '2 Samuel', count: '1 verse', citations: ['2 Sm 6:1-17'] },
    { name: '1 Kings', count: '1 verse', citations: ['1 Kgs 6:1-2'] },
    { name: '2 Kings', count: '1 verse', citations: ['2 Kgs 25:8-10'] },
    { name: 'Ezra', count: '1 verse', citations: ['Ezr 1:1-4'] },
    { name: 'Nehemiah', count: '1 verse', citations: ['Neh 2:1-8'] },
    { name: '1 Maccabees', count: '1 verse', citations: ['1 Mc 3:1-26'] },
    {
      name: 'Matthew',
      count: '2 verses',
      citations: ['Mt 2:1-12', 'Mt 27:33-37'],
    },
    {
      name: 'Luke',
      count: '3 verses',
      citations: ['Lk 2:22-38', 'Lk 2:41-52', 'Lk 24:1-12'],
    },
    { name: 'Acts', count: '1 verse', citations: ['Acts 2:1-4'] },
  ];

  for (const card of cards) {
    const header = panel.getByRole('button', {
      name: new RegExp(`^${card.name}\\b`),
    });

    await expect(header).toBeVisible();
    await expect(header).toHaveAttribute('aria-expanded', 'true');
    await expect(header).toContainText(card.count);

    for (const citation of card.citations) {
      await expect(panel.getByText(citation, { exact: true })).toBeVisible();
    }
  }

  for (const fullCitation of [
    '1 Kings 6:1-2',
    '2 Kings 25:8-10',
    'Matthew 2:1-12',
    'Matthew 27:33-37',
    'Luke 2:22-38',
    'Luke 24:1-12',
  ]) {
    await expect(panel.getByText(fullCitation, { exact: true })).toHaveCount(0);
  }

  for (const chapterLabel of [
    '1 Kings 6',
    '2 Kings 25',
    'Matthew 2',
    'Matthew 27',
    'Luke 2',
    'Luke 24',
    'Acts 2',
  ]) {
    await expect(panel.getByText(chapterLabel, { exact: true })).toBeVisible();
  }

  const matthew = panel.getByRole('button', { name: /^Matthew\b/ });

  await matthew.click();

  await expect(matthew).toHaveAttribute('aria-expanded', 'false');
  await expect(panel.getByText('Matthew 2', { exact: true })).toBeHidden();
  await expect(panel.getByText('Mt 2:1-12', { exact: true })).toBeHidden();
  await expect(
    panel.getByRole('button', { name: /^Luke\b/ }),
  ).toHaveAttribute('aria-expanded', 'true');

  await matthew.click();

  await expect(matthew).toHaveAttribute('aria-expanded', 'true');
  await expect(panel.getByText('Mt 2:1-12', { exact: true })).toBeVisible();
});

test('panel location tab lists candidates for Libnah', async ({ page }) => {
  await page.goto('/?place=libnah');

  const panel = page.getByRole('complementary');

  await panel.getByRole('tab', { name: 'Location' }).click();

  await expect(panel.getByText('2 candidates')).toBeVisible();

  const candidates = panel.getByTestId('candidate');
  await expect(candidates).toHaveCount(2);
  await expect(panel.getByText('Primary', { exact: true })).toHaveCount(0);

  await expect(panel.getByTestId('modern-identification')).toContainText('Modern Identification');
  await expect(panel.getByTestId('modern-identification')).toContainText('Libnah');

  const first = candidates.first();
  const second = candidates.nth(1);

  await expect(first.getByText('Modern Identification', { exact: true })).toHaveCount(0);
  await expect(first.getByText('Status', { exact: true })).toBeVisible();
  await expect(first.getByText('Confidence', { exact: true })).toBeVisible();
  await expect(first.getByText('Proposed identification', { exact: true })).toBeVisible();
  await expect(first.getByTestId('candidate-confidence')).toHaveText('Medium');
  await expect(first.getByTestId('candidate-confidence')).not.toContainText(/confidence/i);

  await expect(second.getByText('Status', { exact: true })).toBeVisible();
  await expect(second.getByText('Confidence', { exact: true })).toBeVisible();
  await expect(second.getByTestId('candidate-confidence')).toHaveText('Low');
  await expect(second.getByTestId('candidate-confidence')).not.toContainText(/confidence/i);
});

test('panel location tab resolves the modern identification for Jericho', async ({ page }) => {
  await page.goto('/?place=jericho');

  const panel = page.getByRole('complementary');

  await panel.getByRole('tab', { name: 'Location' }).click();

  const modernIdentification = panel.getByTestId('modern-identification');
  const candidate = panel.getByTestId('candidate');

  await expect(modernIdentification.getByText('Modern Identification', { exact: true })).toBeVisible();
  await expect(modernIdentification).toContainText('Tell es-Sultan');
  await expect(candidate).toHaveCount(1);
  await expect(candidate.getByText('Modern Identification', { exact: true })).toHaveCount(0);
  await expect(candidate.getByText('Status', { exact: true })).toBeVisible();
  await expect(candidate.getByText('Confidence', { exact: true })).toBeVisible();
  await expect(candidate.getByTestId('candidate-confidence')).toHaveText('High');

  const sectionOrder = await panel
    .locator('[data-testid="modern-identification"], [data-testid="location-coordinates"]')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-testid')));

  expect(sectionOrder).toEqual(['modern-identification', 'location-coordinates']);
});

test('journey menu lists each journey with its route summary', async ({ page }) => {
  await page.goto('/');

  const journeysButton = page.getByRole('button', { name: 'Journeys', exact: true });
  await expect(journeysButton).toBeEnabled();
  await journeysButton.click();

  const heading = page.getByRole('heading', { name: 'Choose a journey' });

  await expect(heading).toBeVisible();
  await expect(heading).toHaveCSS('font-family', /Literata|literata/i);

  await expect(page.getByRole('menuitem', { name: /All places/ })).toHaveCount(0);
  await expect(page.getByRole('menuitem', { name: /The Exodus/ }))
    .toContainText('Rameses → Jericho · 3 stops');
  await expect(page.getByRole('menuitem', { name: /Pauline Mission/ }))
    .toContainText('Antioch → Rome · 5 stops');

  const exodusName = page
    .getByRole('menuitem', { name: /The Exodus/ })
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
    .getByRole('menuitem', { name: /Cuộc xuất hành/ })
    .getByText('Cuộc xuất hành', { exact: true });

  await expect(journeyName).toHaveCSS('font-family', /Be Vietnam Pro|beVietnamPro|be-vietnam-pro/i);
  await expect(journeyName).not.toHaveCSS('font-family', /Literata/i);
});

test('journey selection filters the map, counts stops and searches globally', async ({ page }) => {
  await page.goto('/');

  const journeysButton = page.getByRole('button', { name: 'Journeys', exact: true });
  await expect(journeysButton).toBeEnabled();
  await journeysButton.click();
  await page.getByRole('menuitem', { name: /The Exodus/ }).click();

  await expect(page).toHaveURL(/journey=exodus/);
  await expect(page.getByTestId('atlas-map')).toBeVisible();
  await expect(page.getByText('3 journey stops', { exact: true })).toBeVisible();

  const globalTrigger = page.getByRole('button', { name: 'Search places' });

  await expect(globalTrigger).toHaveAttribute('aria-expanded', 'false');
  await globalTrigger.click();

  const searchDialog = page.getByRole('dialog');
  const globalSearch = searchDialog.getByRole('combobox');

  await expect(searchDialog.getByRole('option')).toHaveCount(25);
  await globalSearch.fill('rome');
  await expect(searchDialog.getByRole('option', { name: /^Rome\b/ })).toBeVisible();
  await globalSearch.fill('jer');
  await expect(searchDialog.getByRole('option', { name: /^Jericho\b/ })).toBeVisible();
  await expect(searchDialog.getByRole('option', { name: /^Jerusalem\b/ })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(searchDialog).toBeHidden();

  const panel = page.getByRole('complementary');

  await panel.getByRole('button', { name: 'Close' }).click();
  await expect(panel.getByRole('heading', { name: 'The Exodus' })).toBeVisible();
  await expect(panel.getByTestId('place-list-close')).toBeVisible();
  await panel.getByTestId('place-list-close').click();

  await expect(page).not.toHaveURL(/journey=/);
  await expect(page).not.toHaveURL(/place=/);
  await expect(panel.getByRole('heading', { name: 'Place list' })).toBeVisible();
  await expect(page.getByText('58 places')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Search places' })).toBeVisible();
});

test('selecting a journey opens its first stop with stop context and guide', async ({ page }) => {
  await page.goto('/');

  const journeysButton = page.getByRole('button', { name: 'Journeys', exact: true });
  await expect(journeysButton).toBeEnabled();
  await journeysButton.click();
  await page.getByRole('menuitem', { name: /Pauline Mission/ }).click();

  await expect(page).toHaveURL(/journey=pauline-mission/);
  await expect(page).toHaveURL(/place=antioch/);

  const panel = page.getByRole('complementary');
  const guide = panel.getByTestId('journey-guide');

  await expect(panel.getByRole('heading', { name: 'Antioch' })).toBeVisible();
  await expect(panel.getByText('Stop 1', { exact: true })).toBeVisible();
  await expect(guide).toBeVisible();
  await expect(guide.getByText('Journey Guide', { exact: true })).toBeVisible();
  await expect(guide.getByText('Pauline Mission', { exact: true })).toBeVisible();
  await expect(guide.getByText('1 of 5 journey stops')).toBeVisible();

  const previous = guide.getByRole('button', { name: 'Previous' });
  const next = guide.getByRole('button', { name: 'Next' });

  await expect(previous).toBeDisabled();
  await expect(next).toBeEnabled();

  await next.click();

  await expect(page).toHaveURL(/place=ephesus/);
  await expect(panel.getByRole('heading', { name: 'Ephesus' })).toBeVisible();
  await expect(panel.getByText('Stop 2', { exact: true })).toBeVisible();
  await expect(guide.getByText('2 of 5 journey stops')).toBeVisible();

  await panel.getByRole('tab', { name: 'References' }).click();
  await expect(guide).toBeVisible();
  await expect(guide.getByText('2 of 5 journey stops')).toBeVisible();

  await panel.getByRole('tab', { name: 'Location' }).click();
  await expect(guide).toBeVisible();
  await expect(guide.getByText('2 of 5 journey stops')).toBeVisible();

  await panel.getByRole('tab', { name: 'Overview' }).click();
  await previous.click();

  await expect(page).toHaveURL(/place=antioch/);
  await expect(panel.getByRole('heading', { name: 'Antioch' })).toBeVisible();
  await expect(panel.getByText('Stop 1', { exact: true })).toBeVisible();
});

test('journey guide disables Next at the last stop', async ({ page }) => {
  await page.goto('/?journey=pauline-mission&place=rome');

  const panel = page.getByRole('complementary');
  const guide = panel.getByTestId('journey-guide');

  await expect(panel.getByRole('heading', { name: 'Rome' })).toBeVisible();
  await expect(panel.getByText('Stop 5', { exact: true })).toBeVisible();
  await expect(guide.getByText('5 of 5 journey stops')).toBeVisible();
  await expect(guide.getByRole('button', { name: 'Next' })).toBeDisabled();
  await expect(guide.getByRole('button', { name: 'Previous' })).toBeEnabled();
});

test('closing the journey from the place list clears journey and place', async ({ page }) => {
  await page.goto('/?journey=pauline-mission&place=ephesus');

  const panel = page.getByRole('complementary');

  await expect(panel.getByTestId('journey-guide')).toBeVisible();
  await expect(panel.getByText('Stop 2', { exact: true })).toBeVisible();

  await panel.getByRole('button', { name: 'Close' }).click();

  await expect(page).not.toHaveURL(/place=/);
  await expect(page).toHaveURL(/journey=pauline-mission/);
  await expect(panel.getByRole('heading', { name: 'Pauline Mission' })).toBeVisible();
  await expect(panel.getByText('Journey', { exact: true })).toBeVisible();
  await expect(panel.getByTestId('place-list-close')).toBeVisible();

  await panel.getByTestId('place-list-close').click();

  await expect(page).not.toHaveURL(/journey=/);
  await expect(page).not.toHaveURL(/place=/);
  await expect(panel.getByRole('heading', { name: 'Place list' })).toBeVisible();
  await expect(page.getByTestId('map-count')).toHaveText('58 places');
});

test('Vietnamese journey stop and guide copy is localized', async ({ page }) => {
  await page.goto('/vi/');

  const journeysButton = page.getByRole('button', { name: 'Hành trình', exact: true });
  await expect(journeysButton).toBeEnabled();
  await journeysButton.click();
  await page.getByRole('menuitem', { name: /Hành trình thánh Phao-lô/ }).click();

  await expect(page).toHaveURL(/journey=pauline-mission/);
  await expect(page).toHaveURL(/place=antioch/);

  const panel = page.getByRole('complementary');
  const guide = panel.getByTestId('journey-guide');

  await expect(panel.getByRole('heading', { name: 'An-ti-ốt' })).toBeVisible();
  await expect(panel.getByText('Điểm dừng 1', { exact: true })).toBeVisible();
  await expect(guide.getByText('Hướng dẫn hành trình', { exact: true })).toBeVisible();
  await expect(
    guide.getByText('1 trong 5 điểm dừng hành trình'),
  ).toBeVisible();
  await expect(guide.getByRole('button', { name: 'Trước' })).toBeDisabled();

  await guide.getByRole('button', { name: 'Tiếp' }).click();

  await expect(page).toHaveURL(/place=ephesus/);
  await expect(panel.getByRole('heading', { name: 'Ê-phê-sô' })).toBeVisible();
  await expect(panel.getByText('Điểm dừng 2', { exact: true })).toBeVisible();
  await expect(
    guide.getByText('2 trong 5 điểm dừng hành trình'),
  ).toBeVisible();
});

test('journey guide fits the mobile sheet without horizontal scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?journey=pauline-mission&place=antioch');

  const guide = page.locator('[data-testid="journey-guide"]:visible');

  await expect(guide).toBeVisible();
  await expect(guide.getByText('Journey Guide', { exact: true })).toBeVisible();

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
    'All types',
    'Settlement',
    'Region',
    'Other feature',
    'Any confidence',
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

  await expect(dialog.getByRole('button', { name: /^Show 58 places/ })).toBeVisible();

  await dialog.getByRole('combobox', { name: 'Book' }).click();
  await expect(page.getByRole('option', { name: /^All Bible books/ })).toContainText('58 places');
  await expect(page.getByRole('option', { name: /^Matthew/ })).toContainText('4 places');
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

  await dialog.getByRole('button', { name: /^Other feature/ }).click();

  const showButton = dialog.getByRole('button', { name: /^Show 5 places/ });
  await expect(showButton).toBeEnabled();
  await showButton.click();

  await expect(page).toHaveURL(/type=landmark/);
  await expect(dialog).toBeHidden();

  const chips = page.getByRole('group', { name: 'Active filters' });
  await expect(chips).toBeVisible();
  await expect(chips.getByTestId('filter-chip')).toHaveCount(1);
  await expect(chips.getByTestId('filter-chip')).toContainText('Other feature');
  await expect(chips.getByTestId('filter-chip')).toContainText('Place types');
  await expect(filtersButton).toHaveAccessibleName(/^Filters\b.*\b1\b/);

  await chips.getByRole('button', { name: 'Remove Other feature' }).click();

  await expect(page).not.toHaveURL(/type=/);
  await expect(chips).toHaveCount(0);

  const mapCount = page.getByTestId('map-count');
  await expect(mapCount).toHaveText('58 places');
});

test('applying a category and confidence combines both filters', async ({ page }) => {
  await page.goto('/');

  const filtersButton = page.getByRole('button', { name: /^Filters/ });
  await expect(filtersButton).toBeEnabled();
  await filtersButton.click();

  const dialog = page.getByRole('dialog', { name: 'Filters' });
  await expect(dialog).toBeVisible();

  await dialog.getByRole('button', { name: /^Settlement/ }).click();
  await dialog.getByRole('button', { name: /^Medium/ }).click();

  const showButton = dialog.getByRole('button', { name: /^Show 9 places/ });
  await expect(showButton).toBeEnabled();
  await showButton.click();

  await expect(page).toHaveURL(/type=city/);
  await expect(page).toHaveURL(/confidence=medium/);
  await expect(dialog).toBeHidden();

  const chips = page.getByRole('group', { name: 'Active filters' });
  await expect(chips.getByTestId('filter-chip')).toHaveCount(2);
  await expect(chips.getByTestId('filter-chip').filter({ hasText: 'Settlement' })).toBeVisible();
  await expect(chips.getByTestId('filter-chip').filter({ hasText: 'Medium' })).toBeVisible();
  await expect(filtersButton).toHaveAccessibleName(/^Filters\b.*\b2\b/);

  const mapCount = page.getByTestId('map-count');
  await expect(mapCount).toHaveText('9 places');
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

  const showButton = dialog.getByRole('button', { name: /^Show 4 places/ });
  await expect(showButton).toBeEnabled();
  await showButton.click();

  await expect(page).toHaveURL(/book=matthew/);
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
  await dialog.getByRole('button', { name: /^Other feature/ }).click();

  const showButton = dialog.getByRole('button', { name: /^Show 1 place/ });
  await expect(showButton).toBeEnabled();
  await showButton.click();

  await expect(page).toHaveURL(/testament=old/);
  await expect(page).toHaveURL(/type=landmark/);
  await expect(dialog).toBeHidden();

  const chips = page.getByRole('group', { name: 'Active filters' });
  await expect(chips.getByTestId('filter-chip').filter({ hasText: 'Old Testament' })).toBeVisible();
  await expect(chips.getByTestId('filter-chip').filter({ hasText: 'Other feature' })).toBeVisible();

  const mapCount = page.getByTestId('map-count');
  await expect(mapCount).toHaveText('1 place');
});

test('applying filters clears a selected place that no longer matches', async ({ page }) => {
  await page.goto('/?place=jerusalem');

  await expect(page.getByRole('heading', { name: 'Jerusalem' })).toBeVisible();

  const filtersButton = page.getByRole('button', { name: /^Filters/ });
  await expect(filtersButton).toBeEnabled();
  await filtersButton.click();

  const dialog = page.getByRole('dialog', { name: 'Filters' });
  await expect(dialog).toBeVisible();

  await dialog.getByRole('button', { name: /^Region/ }).click();

  const showButton = dialog.getByRole('button', { name: /^Show 2 places/ });
  await expect(showButton).toBeEnabled();
  await showButton.click();

  await expect(page).not.toHaveURL(/place=/);
  await expect(page.getByRole('heading', { name: 'Jerusalem' })).toHaveCount(0);

  const chips = page.getByRole('group', { name: 'Active filters' });
  await expect(chips.getByTestId('filter-chip').filter({ hasText: 'Region' })).toBeVisible();

  const mapCount = page.getByTestId('map-count');
  await expect(mapCount).toHaveText('2 places');
});

test('filter panel reset only clears the draft until Show is pressed', async ({ page }) => {
  await page.goto('/?type=landmark');

  const mapCount = page.getByTestId('map-count');
  await expect(mapCount).toHaveText('5 places');

  const filtersButton = page.getByRole('button', { name: /^Filters/ });
  await expect(filtersButton).toBeEnabled();
  await filtersButton.click();

  const dialog = page.getByRole('dialog', { name: 'Filters' });
  await expect(dialog).toBeVisible();

  await dialog.getByRole('button', { name: 'Reset filters' }).click();

  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: /^All types/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page).toHaveURL(/type=landmark/);
  await expect(mapCount).toHaveText('5 places');

  const showButton = dialog.getByRole('button', { name: /^Show 58 places/ });
  await expect(showButton).toBeEnabled();
  await showButton.click();

  await expect(page).not.toHaveURL(/type=/);
  await expect(dialog).toBeHidden();
  await expect(mapCount).toHaveText('58 places');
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
