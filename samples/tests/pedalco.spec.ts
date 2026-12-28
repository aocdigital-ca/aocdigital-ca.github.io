// Pedal & Co (fictional bike rental sample): completed tests written from the real DOM.
import { test, expect, Page } from '@playwright/test';
import fs from 'node:fs';
import { readPdf } from './support/pdf';

test.use({ timezoneId: 'America/Toronto', locale: 'en-CA' });
test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-28T13:30:00-05:00') });
});

async function bookQuayRunner(page: Page) {
  await page.goto('pedal-co/bikes.html');
  await page.getByTestId('add-bike-0').click();
  await expect(page.getByText('Bike added.')).toBeVisible();
  await page.goto('pedal-co/checkout.html');
  await expect(page.getByText('Quay Runner')).toBeVisible();
}
const total = (page: Page) => page.getByRole('main');

test.describe('Pedal & Co', () => {
  test('promo RIDE10 gives 10% once, even if Apply is pressed twice', async ({ page }) => {
    await bookQuayRunner(page);
    await page.getByTestId('promo-code').fill('RIDE10');
    await page.getByTestId('apply-promo').click();
    await page.getByTestId('apply-promo').click();
    // $9.00 - 10% = $8.10; HST 13% = $1.05; total $9.15
    await expect(total(page)).toContainText(/Total CAD\s*\$9\.15/);
  });

  test('promo RIDE10 applied once: correct total', async ({ page }) => {
    await bookQuayRunner(page);
    await page.getByTestId('promo-code').fill('RIDE10');
    await page.getByTestId('apply-promo').click();
    await expect(total(page)).toContainText(/Total CAD\s*\$9\.15/);
  });

  test('duration and extras update the total', async ({ page }) => {
    await bookQuayRunner(page);
    await page.getByTestId('rental-duration').selectOption({ label: '2 hours' });
    await page.getByTestId('extra-helmet').check();
    // bikes $18.00 + helmet $3.00 = $21.00; HST $2.73; total $23.73
    await expect(total(page)).toContainText(/Total CAD\s*\$23\.73/);
  });

  test('pay and reserve: asks first, and a double click creates one rental', async ({ page }) => {
    await bookQuayRunner(page);
    await page.getByRole('button', { name: 'Fill sample details' }).click();
    const confirm = page.getByRole('dialog', { name: 'Confirm reservation?' });
    await page.getByTestId('pay-reserve').click();
    await confirm.getByRole('button', { name: 'Pay and reserve' }).dblclick();
    await expect(confirm).toBeHidden();
    await page.goto('pedal-co/rentals.html');
    await expect(page.getByRole('button', { name: 'Active (2)' })).toBeVisible();
  });

  test('pay offline: clear message, card name kept, no rental until back online', async ({ page, context }) => {
    await bookQuayRunner(page);
    await page.getByRole('button', { name: 'Fill sample details' }).click();
    const name = await page.getByRole('textbox', { name: 'Name on card' }).inputValue();
    await context.setOffline(true);
    await page.getByTestId('pay-reserve').click();
    await expect(page.getByText(/offline/i).locator('visible=true').first()).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Name on card' })).toHaveValue(name);
    await context.setOffline(false);
    await page.goto('pedal-co/rentals.html');
    await expect(page.getByRole('button', { name: 'Active (1)' })).toBeVisible();
  });

  test('extend rental +1 hour recalculates the price', async ({ page }) => {
    await page.goto('pedal-co/rentals.html');
    await page.getByTestId('extend-rental').click();
    const confirm = page.locator('dialog[open]');
    if (await confirm.count()) await confirm.getByRole('button', { name: /extend|yes|confirm/i }).first().click();
    // 3 h at $9.00 = $30.51 with HST; 4 h = $36.00 + HST = $40.68
    await expect(page.getByText(/4 h · \$40\.68/)).toBeVisible();
  });

  test('request refund: a reason is required; "No" changes nothing', async ({ page }) => {
    await page.goto('pedal-co/rentals.html');
    await page.getByTestId('request-refund').click();
    const confirm = page.locator('dialog[open]');
    await expect(confirm).toBeVisible();
    await confirm.getByRole('button', { name: /request|submit|send/i }).first().click();
    await expect(confirm).toBeVisible();
    await confirm.getByRole('button', { name: /no|back|keep/i }).first().click();
    await expect(page.getByText('Riding')).toBeVisible();
  });

  test('delete account asks first; "No" keeps the account', async ({ page }) => {
    await page.goto('pedal-co/rentals.html');
    await page.getByRole('button', { name: 'Delete account' }).click();
    const confirm = page.locator('dialog[open]');
    await expect(confirm).toBeVisible();
    await confirm.getByRole('button', { name: /no|back|keep/i }).first().click();
    await page.reload();
    await expect(page.getByRole('button', { name: 'Active (1)' })).toBeVisible();
  });

  test('waiver: PDF opens; a wrong file type is refused and a JPG is accepted', async ({ page }) => {
    await page.goto('pedal-co/waiver.html');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('download-form').click()]);
    const pdf = await readPdf(fs.readFileSync(await dl.path()));
    expect(pdf.text).toContain('Rider liability waiver');
    await page.getByTestId('upload-document').setInputFiles({ name: 'waiver.docx', mimeType: 'application/octet-stream', buffer: Buffer.from('PK') });
    await page.getByTestId('submit-document').click();
    await expect(page.getByText(/PDF or JPG/).and(page.locator('[role=alert], .error, .field-error')).first()).toBeVisible();
    await page.getByTestId('upload-document').setInputFiles('support/signed-waiver.jpg');
    await page.getByTestId('submit-document').click();
    await expect(page.getByRole('main').getByText('signed-waiver.jpg')).toBeVisible();
  });
});
