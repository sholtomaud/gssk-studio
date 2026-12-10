import { expect, test } from './fixtures.ts';
import { edgeMidpoint, openExample, run } from './helpers.ts';

test('money is fiat or crypto: the coin is set on the flow, flagged until confirmed, and reported through a rate (issue #72)', async ({
  page,
}) => {
  await openExample(page, 'purchases');
  const money = page.locator('studio-page .palette .flows .flow-group[data-kind="monetary"]');
  await expect(money.locator('.flow-type')).toHaveText(['Fiat money', 'Crypto']);

  // Crypto dropped on the salary flow: BTC, the default, drawn in the warning style.
  const canvas = page.locator('diagram-canvas svg.canvas');
  const box = (await canvas.boundingBox())!;
  const p = await edgeMidpoint(page, 'pay', 0.5);
  await page.getByRole('button', { name: 'Add Crypto flow' }).dragTo(canvas, {
    targetPosition: { x: p.x - box.x, y: p.y - box.y },
  });
  const pay = page.locator('g.edge[data-edge="pay"]');
  await expect(pay).toHaveClass(/money-warning/);
  await expect(pay.locator('.money-code')).toHaveText('₿?');
  await expect(pay.locator('title')).toContainText('not yet confirmed');
  await expect(page.locator('inspector-panel input[name="money-code"]')).toHaveValue('BTC');
  await expect(page.locator('inspector-panel .issues')).toContainText('BTC, the default');

  // Confirming clears the warning; the bank now takes AUD and BTC with no rate between them.
  await page.getByRole('button', { name: 'Confirm BTC' }).click();
  await expect(pay).not.toHaveClass(/money-warning/);
  await expect(pay.locator('.money-code')).toHaveText('₿');
  await expect(page.locator('inspector-panel .issues')).toContainText(
    'AUD and BTC, with no exchange rate'
  );

  // A rate, typed in with its source, clears it.
  await canvas.focus();
  await page.keyboard.press('Escape');
  await page.getByText('Add a rate…').click();
  await page.locator('inspector-panel input[name="rate-base"]').fill('BTC');
  await page.locator('inspector-panel input[name="rate-quote"]').fill('AUD');
  await page.locator('inspector-panel input[name="rate-value"]').fill('150000');
  await page.locator('inspector-panel input[name="rate-source"]').fill('Synthetic test rate');
  await page.getByRole('button', { name: 'Add rate' }).click();
  await expect(page.locator('inspector-panel .rate[data-rate="btc_aud"]')).toBeVisible();
  await expect(page.locator('inspector-panel .issues')).not.toContainText('no exchange rate');

  // Rates also come from a CSV file, each keeping its source.
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Import rates CSV' }).click();
  await (
    await chooser
  ).setFiles({
    name: 'rates.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('base,quote,rate,date,source\nEUR,AUD,1.6,2026-12-01,Synthetic\n'),
  });
  await expect(page.locator('inspector-panel .rate[data-rate="eur_aud"]')).toContainText(
    'Imported from CSV'
  );

  // Results in a reporting currency say which rate they used.
  await run(page);
  await page.locator('results-panel select[name="reporting-currency"]').selectOption('BTC');
  await expect(page.locator('results-panel .rates-used')).toContainText(
    'In BTC: 1 BTC = 150000 AUD (Synthetic test rate)'
  );
});
