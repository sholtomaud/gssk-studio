import { expect, test, type Page } from './fixtures.ts';

/** The tilted plot's frame on the synthetic photo: top left, top right, bottom right, bottom left. */
const FRAME = [
  [150, 90],
  [860, 150],
  [820, 640],
  [90, 560],
] as const;

/**
 * A synthetic plot, never a real photo: a filled frame with a straight line
 * from its bottom left to its top right corner. Tilted, or square on at
 * (100, 100) to (900, 500).
 */
async function plot(page: Page, tilted: boolean): Promise<Buffer> {
  const frame = tilted
    ? FRAME
    : ([
        [100, 100],
        [900, 100],
        [900, 500],
        [100, 500],
      ] as const);
  const url = await page.evaluate((q) => {
    const c = document.createElement('canvas');
    c.width = 1000;
    c.height = 700;
    const g = c.getContext('2d')!;
    g.fillStyle = '#c33';
    g.fillRect(0, 0, 1000, 700);
    g.beginPath();
    for (const [x, y] of q) g.lineTo(x!, y!);
    g.closePath();
    g.fillStyle = '#fff';
    g.fill();
    g.strokeStyle = '#000';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(q[3]![0]!, q[3]![1]!);
    g.lineTo(q[1]![0]!, q[1]![1]!);
    g.stroke();
    return c.toDataURL('image/png');
  }, frame);
  return Buffer.from(url.split(',')[1]!, 'base64');
}

async function addPlot(page: Page, tilted: boolean) {
  await page.goto('validate');
  await page
    .locator('validate-page .bulk-input')
    .setInputFiles([
      { name: 'pond-plot.png', mimeType: 'image/png', buffer: await plot(page, tilted) },
    ]);
  const c = page.getByRole('article', { name: 'pond' });
  await expect(c.locator('li.photo')).toHaveCount(1);
  return c;
}

/** Where a place in the photo's pixels is on screen. */
async function onScreen(page: Page, dialog: string, at: readonly [number, number]) {
  const img = page.getByRole('dialog', { name: dialog }).locator('photo-stage img');
  await expect(img).toBeVisible();
  return img.evaluate(
    (e, [x, y]) => {
      const i = e as HTMLImageElement;
      const r = i.getBoundingClientRect();
      return {
        x: r.left + (x! / i.naturalWidth) * r.width,
        y: r.top + (y! / i.naturalHeight) * r.height,
      };
    },
    [...at]
  );
}

async function dragMark(
  page: Page,
  dialog: string,
  label: string,
  to: readonly [number, number]
): Promise<void> {
  const box = (await page
    .getByRole('dialog', { name: dialog })
    .getByRole('button', { name: label })
    .boundingBox())!;
  const p = await onScreen(page, dialog, to);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(p.x, p.y, { steps: 4 });
  await page.mouse.up();
}

/** The stored thumbnail's colour at a fraction of its size. */
function colourAt(page: Page, fx: number, fy: number) {
  return page.locator('li.photo img').evaluate(
    async (e, [fx, fy]) => {
      const i = e as HTMLImageElement;
      await i.decode();
      const c = document.createElement('canvas');
      c.width = i.naturalWidth;
      c.height = i.naturalHeight;
      const g = c.getContext('2d')!;
      g.drawImage(i, 0, 0);
      return [...g.getImageData(fx! * c.width, fy! * c.height, 1, 1).data].slice(0, 3);
    },
    [fx, fy]
  );
}

test('a photo taken at an angle is straightened by its corners, and can go back (FR-VAL-012)', async ({
  page,
}) => {
  const c = await addPlot(page, true);
  await expect(c.locator('.name')).toContainText('1000×700');
  await c.getByRole('button', { name: 'Straighten pond-plot.png' }).click();
  const dialog = page.getByRole('dialog', { name: 'Straighten photo' });
  await expect(dialog.getByRole('button', { name: 'Use the photo as taken' })).toBeHidden();
  const names = ['Top left', 'Top right', 'Bottom right', 'Bottom left'];

  // Corners that cross are refused, in words.
  await dragMark(page, 'Straighten photo', 'Top left corner', [950, 400]);
  await expect(dialog.getByRole('status')).toContainText('cross');
  await expect(dialog.getByRole('button', { name: 'Straighten', exact: true })).toBeDisabled();

  for (const [i, n] of names.entries())
    await dragMark(page, 'Straighten photo', `${n} corner`, FRAME[i]!);
  await dialog.getByRole('button', { name: 'Straighten', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(c.locator('.name')).toContainText('straightened');

  // The red surround is gone from just inside every corner, and the line runs corner to corner.
  for (const [x, y] of [
    [0.02, 0.03],
    [0.98, 0.97],
  ] as const)
    expect(Math.min(...(await colourAt(page, x, y)))).toBeGreaterThan(200);
  expect(Math.max(...(await colourAt(page, 0.5, 0.5)))).toBeLessThan(80);

  // The photo as taken comes back, after a reload too.
  await page.reload();
  await c.getByRole('button', { name: 'Straighten pond-plot.png' }).click();
  await dialog.getByRole('button', { name: 'Use the photo as taken' }).click();
  await expect(dialog).toBeHidden();
  await expect(c.locator('.name')).toContainText('1000×700');
  await expect(c.locator('.name')).not.toContainText('straightened');
});

test('a plot is digitised by hand into the observations of the case’s model (FR-VAL-013)', async ({
  page,
}) => {
  const c = await addPlot(page, false);
  // Only a plot is digitised.
  await c.getByLabel('What pond-plot.png shows').selectOption('listing');
  await expect(c.getByRole('button', { name: 'Digitise pond-plot.png' })).toBeHidden();
  await c.getByLabel('What pond-plot.png shows').selectOption('plot');

  // Before there is a model, the points are kept but have nowhere to go.
  await c.getByRole('button', { name: 'Digitise pond-plot.png' }).click();
  const dialog = page.getByRole('dialog', { name: 'Digitise plot' });
  await expect(dialog.getByRole('button', { name: 'Add to model' })).toBeDisabled();
  await dragMark(page, 'Digitise plot', 'Time axis mark T1', [100, 500]);
  await dragMark(page, 'Digitise plot', 'Time axis mark T2', [900, 500]);
  await dragMark(page, 'Digitise plot', 'Value axis mark V2', [100, 100]);
  await dragMark(page, 'Digitise plot', 'Value axis mark V1', [100, 300]);
  await expect(dialog.locator('.status')).toContainText('time axis');
  await dialog.getByLabel('T1', { exact: true }).fill('0');
  await dialog.getByLabel('T2', { exact: true }).fill('40');
  await dialog.getByLabel('V1', { exact: true }).fill('100');
  await dialog.getByLabel('V2', { exact: true }).fill('200');
  await expect(dialog.locator('.status')).toBeEmpty();
  await dialog.getByLabel('Name', { exact: true }).fill('Grass');
  await dialog.getByLabel('Unit', { exact: true }).fill('kg');
  for (const at of [
    [300, 400],
    [500, 300],
    [700, 200],
  ] as const) {
    const p = await onScreen(page, 'Digitise plot', at);
    await page.mouse.click(p.x, p.y);
  }
  await expect(dialog.locator('.readout')).toContainText('Point 3 of 3');
  const time = async () =>
    Number(/time ([\d.]+)/.exec((await dialog.locator('.readout').textContent()) ?? '')?.[1]);
  // A click lands within a screen pixel: under a tenth of a unit of time here.
  const placed = await time();
  expect(Math.abs(placed - 30)).toBeLessThan(0.1);
  // Nudge the last point by keyboard: ten pixels right is half a unit of time.
  await dialog.getByRole('button', { name: 'Point 3' }).focus();
  await page.keyboard.press('Shift+ArrowRight');
  expect(await time()).toBeCloseTo(placed + 0.5, 1);
  // One point too many, taken away again.
  const extra = await onScreen(page, 'Digitise plot', [800, 450]);
  await page.mouse.click(extra.x, extra.y);
  await expect(dialog.locator('.readout')).toContainText('of 4');
  await dialog.getByRole('button', { name: 'Remove point' }).click();
  await expect(dialog.locator('.readout')).toContainText('of 3');

  const download = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Download CSV' }).click();
  expect((await download).suggestedFilename()).toBe('digitised.csv');
  await dialog.getByRole('button', { name: 'Done' }).click();
  await expect(c.locator('.name')).toContainText('3 points read');

  // Give the case a model. Nothing is sent: consent is refused.
  await page.goto('settings');
  await page.locator('settings-page select[name="active"]').selectOption('local');
  await page.goto('validate');
  await c.getByRole('button', { name: 'Build from photos' }).click();
  const consent = page.locator('consent-dialog dialog.consent');
  await expect(consent).toBeVisible();
  await consent.getByRole('button', { name: 'Don’t send' }).click();

  // The points are still there after all that, and go into the model once however often added.
  await page.goto('validate');
  await c.getByRole('button', { name: 'Digitise pond-plot.png' }).click();
  await expect(dialog.getByRole('button', { name: /^Point/ })).toHaveCount(3);
  await dialog.getByRole('button', { name: 'Add to model' }).click();
  await expect(dialog.locator('.status')).toContainText('Added 1 curve to pond as observations.');
  await dialog.getByRole('button', { name: 'Add to model' }).click();
  await expect(dialog.getByRole('button', { name: 'Add to model' })).toBeEnabled();
  const observations = await page.evaluate(
    () =>
      new Promise<{ name: string; unit: string; source: string; times: number[] }[]>((resolve) => {
        const open = indexedDB.open('gssk-studio');
        open.onsuccess = () => {
          const all = open.result.transaction('models').objectStore('models').getAll();
          all.onsuccess = () => {
            open.result.close();
            resolve(all.result.flatMap((m) => m.model._observations ?? []));
          };
        };
      })
  );
  expect(observations).toHaveLength(1);
  expect(observations[0]).toMatchObject({
    name: 'Grass',
    unit: 'kg',
    source: 'Digitised by hand from pond-plot.png',
  });
  expect(observations[0]!.times).toHaveLength(3);
  expect(observations[0]!.times[1]).toBeCloseTo(20, 0);
});
