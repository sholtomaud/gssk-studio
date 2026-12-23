import { expect, test, type Page } from './fixtures.ts';

const LOCAL = 'http://127.0.0.1:8080/v1/chat/completions';

/** A synthetic PNG drawn in the page: a box and a line, like a figure. Never a real photo. */
async function png(page: Page, w: number, h: number): Promise<Buffer> {
  const url = await page.evaluate(
    ([w, h]) => {
      const c = document.createElement('canvas');
      c.width = w!;
      c.height = h!;
      const g = c.getContext('2d')!;
      g.fillStyle = '#fff';
      g.fillRect(0, 0, w!, h!);
      g.strokeStyle = '#000';
      g.lineWidth = Math.max(2, w! / 200);
      g.strokeRect(w! * 0.2, h! * 0.3, w! * 0.3, h! * 0.4);
      g.beginPath();
      g.moveTo(w! * 0.5, h! * 0.5);
      g.lineTo(w! * 0.9, h! * 0.5);
      g.stroke();
      return c.toDataURL('image/png');
    },
    [w, h]
  );
  return Buffer.from(url.split(',')[1]!, 'base64');
}

test('photos go in as cases, grouped by figure name, shrunk and kept in this browser (FR-VAL-010)', async ({
  page,
}) => {
  await page.goto('validate');
  await expect(page.getByRole('heading', { name: 'Validate', exact: true })).toBeVisible();
  await expect(page.getByText('No cases yet.')).toBeVisible();
  const big = await png(page, 3200, 2400);
  const small = await png(page, 400, 300);
  await page.locator('validate-page .bulk-input').setInputFiles([
    { name: 'fig2-6-diagram.png', mimeType: 'image/png', buffer: big },
    { name: 'fig2-6-plot.png', mimeType: 'image/png', buffer: small },
    { name: 'IMG_0001.png', mimeType: 'image/png', buffer: small },
    { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image') },
  ]);
  const note = page.locator('validate-page .note');
  await expect(note).toContainText('Added 3 photos as 2 cases.');
  await expect(note).toContainText('notes.txt is not a JPEG, PNG, WebP or GIF image.');

  const fig = page.getByRole('article', { name: 'fig2-6' });
  await expect(fig.locator('li.photo')).toHaveCount(2);
  // Tagged by the word in each name, and the large one shrunk to 1600 px on its long edge.
  await expect(fig.getByLabel('What fig2-6-diagram.png shows')).toHaveValue('diagram');
  await expect(fig.getByLabel('What fig2-6-plot.png shows')).toHaveValue('plot');
  await expect(fig.locator('li.photo').first()).toContainText('1600×1200');
  await expect(fig.locator('li.photo img').first()).toHaveJSProperty('naturalWidth', 1600);
  await expect(page.getByRole('article', { name: 'IMG_0001' })).toBeVisible();

  // Fix a tag and add the citation; both are kept.
  await fig.getByLabel('What fig2-6-plot.png shows').selectOption('listing');
  await fig.getByLabel('Source').fill('Synthetic test figure');
  await fig.getByLabel('Source').blur();

  await page.reload();
  const again = page.getByRole('article', { name: 'fig2-6' });
  await expect(again.locator('li.photo')).toHaveCount(2);
  await expect(again.getByLabel('What fig2-6-plot.png shows')).toHaveValue('listing');
  await expect(again.getByLabel('Source')).toHaveValue('Synthetic test figure');

  // Remove one photo; delete a case.
  await again.getByRole('button', { name: 'Remove fig2-6-plot.png' }).click();
  await expect(again.locator('li.photo')).toHaveCount(1);
  page.once('dialog', (d) => void d.accept());
  await page
    .getByRole('article', { name: 'IMG_0001' })
    .getByRole('button', { name: 'Delete case' })
    .click();
  await expect(page.getByRole('article', { name: 'IMG_0001' })).toHaveCount(0);
});

test('a new case takes photos from the camera input, and cannot build until it has one', async ({
  page,
}) => {
  await page.goto('validate');
  const form = page.getByRole('form', { name: 'New case' });
  await form.getByLabel('Title').fill('Pond');
  await form.getByLabel('Figure').fill('Fig. 1');
  await form.getByRole('button', { name: 'Add case' }).click();
  const pond = page.getByRole('article', { name: 'Pond' });
  await expect(pond.getByRole('button', { name: 'Build from photos' })).toBeDisabled();
  // The phone's rear camera: a file input with capture="environment".
  const take = pond.locator('input.take-input');
  await expect(take).toHaveAttribute('capture', 'environment');
  await take.setInputFiles({
    name: 'image.png',
    mimeType: 'image/png',
    buffer: await png(page, 800, 600),
  });
  await expect(pond.locator('li.photo')).toHaveCount(1);
  await expect(pond.getByRole('button', { name: 'Build from photos' })).toBeEnabled();
});

test('Build from photos sends the photos to the assistant only after consent, showing each one (FR-VAL-011)', async ({
  page,
}) => {
  const seen: Record<string, unknown>[] = [];
  await page.route(LOCAL, async (route) => {
    seen.push(route.request().postDataJSON() as Record<string, unknown>);
    await route.fulfill({
      json: {
        model: 'local',
        choices: [
          {
            message: { content: 'I read a storage and a flow from the diagram.' },
            finish_reason: 'stop',
          },
        ],
      },
    });
  });
  await page.goto('settings');
  await page.locator('settings-page select[name="active"]').selectOption('local');
  await page.goto('validate');
  await page
    .locator('validate-page .bulk-input')
    .setInputFiles([
      { name: 'tank-diagram.png', mimeType: 'image/png', buffer: await png(page, 800, 600) },
    ]);
  const c = page.getByRole('article', { name: 'tank' });
  await c.getByLabel('Source').fill('Synthetic test figure');
  await c.getByLabel('Source').blur();
  await c.getByRole('button', { name: 'Build from photos' }).click();

  await expect(page).toHaveURL(/\/model\//);
  const consent = page.locator('consent-dialog dialog.consent');
  await expect(consent).toBeVisible();
  expect(seen).toHaveLength(0);
  await expect(consent.getByRole('list', { name: 'Images sent' }).locator('img')).toHaveCount(1);
  await expect(consent).toContainText('SHA-256');
  const payload = consent.locator('pre.payload');
  await expect(payload).toContainText('the energy diagram (tank-diagram.png)');
  await expect(payload).toContainText('Synthetic test figure');
  await expect(payload).toContainText('[image 1: JPEG');
  await expect(payload).not.toContainText('base64,');
  await consent.getByRole('button', { name: 'Send', exact: true }).click();

  await expect(page.locator('assistant-panel .msg.assistant')).toContainText(
    'I read a storage and a flow'
  );
  expect(seen).toHaveLength(1);
  const user = (seen[0]!.messages as { role: string; content: unknown }[])[1]!;
  const parts = user.content as { type: string; image_url?: { url: string } }[];
  expect(parts.map((p) => p.type)).toEqual(['text', 'image_url']);
  expect(parts[1]!.image_url!.url).toMatch(/^data:image\/jpeg;base64,\/9j\//);
  await expect(page.locator('assistant-panel .msg.user img')).toHaveCount(1);

  // Back on the Validate page the case opens the model it built.
  await page.goto('validate');
  await expect(
    page.getByRole('article', { name: 'tank' }).getByRole('link', { name: 'Open model' })
  ).toBeVisible();
});
