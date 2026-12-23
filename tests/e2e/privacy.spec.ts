import { expect, test } from './fixtures.ts';
import { openExample, run } from './helpers.ts';

/** NFR-PRIV-003: nothing leaves the app origin while a model is built and run. */
test('no request goes outside the app origin', async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const foreign: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (url.protocol === 'data:' || url.protocol === 'blob:') return;
    if (url.origin !== origin) foreign.push(req.url());
  });
  await openExample(page, 'economy');
  await run(page);
  await page.goto('kernel');
  await expect(page.locator('.k-status')).toHaveText(/Verified/);
  expect(foreign).toEqual([]);
});

/**
 * The page may reach only its own origin, the assistant's providers (ADR 0016),
 * the data sources (ADR 0040), Zenodo (ADR 0051) and devices on the local network by .local
 * name (ADR 0033).
 */
test('the CSP lists only its own origin, the assistant’s providers, data sources, Zenodo and .local devices', async ({
  page,
}) => {
  await page.goto('./');
  const csp = await page
    .locator('meta[http-equiv="Content-Security-Policy"]')
    .getAttribute('content');
  const connect = csp?.split(';').find((d) => d.trim().startsWith('connect-src'));
  expect(connect?.trim().split(/\s+/).slice(1)).toEqual([
    "'self'",
    'http://localhost:*',
    'http://127.0.0.1:*',
    'https://api.anthropic.com',
    'https://api.openai.com',
    'https://generativelanguage.googleapis.com',
    'https://openrouter.ai',
    // The data sources' origins (ADR 0040), each called only once turned on and approved.
    'https://environment.data.gov.uk',
    'https://api.waterdata.usgs.gov',
    'https://api.coingecko.com',
    // Zenodo, for archiving drafts the person reviews and publishes there (ADR 0051).
    'https://zenodo.org',
    'https://sandbox.zenodo.org',
    'ws://*.local:*',
  ]);
});

test.describe('the test guard', () => {
  // Console errors are allowed here, so only the guard's block can fail the test.
  test.use({ allowErrors: [/./] });

  test('fails any test whose page reaches outside the app', async ({ page }) => {
    test.fail(true, 'the guard aborts the request and fails the test, as it should');
    await page.goto('./');
    await page.evaluate(() => fetch('http://127.0.0.1:9/probe').catch(() => undefined));
  });
});
