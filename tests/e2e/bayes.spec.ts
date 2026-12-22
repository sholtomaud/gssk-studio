import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

async function calibrated(page: import('@playwright/test').Page) {
  await openExample(page, 'reservoir');
  await page.locator('[data-edge="runoff"] .hit').dispatchEvent('pointerdown', { button: 0 });
  await page.locator('inspector-panel input[name="k"]').fill('1.6');
  await run(page);
  await page.getByRole('button', { name: 'Fit to observations' }).click();
  await page.getByRole('button', { name: 'Calibrate rates…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Calibrate rates' });
  await dialog.getByRole('checkbox', { name: /^supply/ }).uncheck();
  await dialog.getByRole('button', { name: 'Calibrate', exact: true }).click();
  await expect(dialog.getByRole('heading', { name: 'Bayesian posterior' })).toBeVisible({
    timeout: 60_000,
  });
  return dialog;
}

test('set priors, see the prior predictive band, sample, see diagnostics and the posterior predictive band (#66)', async ({
  page,
}) => {
  test.setTimeout(240_000);
  const dialog = await calibrated(page);

  // Priors: a log-normal on runoff around 1, within ×4.
  await dialog.getByLabel('Prior for rate k of runoff').selectOption('lognormal');
  await dialog.getByLabel('Prior centre for rate k of runoff').fill('1');
  await dialog.getByLabel('Prior spread for rate k of runoff').fill('4');

  await dialog.getByRole('button', { name: 'Prior predictive' }).click();
  await expect(dialog.getByRole('img', { name: /^Prior predictive of / })).toBeVisible({
    timeout: 60_000,
  });
  await expect(dialog.locator('.bayes-out')).toContainText('log-normal, median 1');

  await dialog.getByLabel('Chains').fill('4');
  await dialog.getByLabel('Warm-up steps').fill('500');
  await dialog.getByLabel('Draws per chain').fill('3000');
  await dialog.getByLabel('Sampling seed').fill('3');
  await dialog.getByRole('button', { name: 'Sample posterior' }).click();
  const status = dialog.locator('[data-converged]');
  await expect(status).toHaveAttribute('data-converged', 'true', { timeout: 220_000 });
  await expect(status).toContainText('Converged: 4 chains × 3000 draws');
  await expect(dialog.locator('table.posterior th', { hasText: 'R̂' })).toBeVisible();
  const runoff = dialog.locator('table.posterior tr[data-param="edge:runoff:params.k"] td');
  expect(Number(await runoff.nth(3).textContent())).toBeLessThan(1.01);
  await expect(runoff.nth(2)).toContainText('–');
  await expect(dialog.locator('table.posterior tr[data-param="sigma"]')).toBeVisible();
  await expect(dialog.getByRole('img', { name: 'Trace of rate k of runoff' })).toBeVisible();
  await expect(dialog.getByRole('img', { name: /^Posterior predictive of / })).toBeVisible();
  await expect(dialog.locator('figure[data-band="Posterior predictive"] figcaption')).toContainText(
    'fitted points inside the 90 % band'
  );
  await expect(dialog.locator('[data-waic]')).toContainText('WAIC');
});

test('a posterior whose chains fail their diagnostics is refused, not shown (#66)', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const dialog = await calibrated(page);
  await dialog.getByLabel('Chains').fill('2');
  await dialog.getByLabel('Warm-up steps').fill('100');
  await dialog.getByLabel('Draws per chain').fill('100');
  await dialog.getByRole('button', { name: 'Sample posterior' }).click();
  const status = dialog.locator('[data-converged]');
  await expect(status).toHaveAttribute('data-converged', 'false', { timeout: 100_000 });
  await expect(status).toContainText('Not reported');
  await expect(
    dialog.locator('table.posterior tr[data-param="edge:runoff:params.k"] td').nth(1)
  ).toHaveText('—');
  await expect(dialog.getByRole('img', { name: /^Posterior predictive of / })).toHaveCount(0);
});
