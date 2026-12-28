// Brindlebill (fictional invoicing sample): completed tests written from the real DOM.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import { readPdf } from './support/pdf';

test.describe('Brindlebill', () => {
  test('new invoice: 10% discount is applied before 13% HST', async ({ page }) => {
    await page.goto('brindlebill/new-invoice.html');
    await page.getByTestId('invoice-client').selectOption({ label: 'Birchloop Press' });
    await page.getByRole('textbox', { name: 'Description' }).fill('Logo refresh');
    await page.getByRole('spinbutton', { name: 'Unit price (CAD)' }).fill('100');
    await page.getByTestId('invoice-discount').fill('10');
    // $100 - 10% = $90; HST 13% of $90 = $11.70; total $101.70
    await expect(page.getByRole('main')).toContainText(/Total CAD\s*\$101\.70/);
  });

  test('new invoice: due date before issue date is refused', async ({ page }) => {
    await page.goto('brindlebill/new-invoice.html');
    await page.getByTestId('invoice-client').selectOption({ label: 'Birchloop Press' });
    await page.getByRole('textbox', { name: 'Description' }).fill('Logo refresh');
    await page.getByRole('spinbutton', { name: 'Unit price (CAD)' }).fill('100');
    await page.getByTestId('issue-date').fill('2027-02-10');
    await page.getByTestId('due-date').fill('2027-02-01');
    await page.getByTestId('save-draft').click();
    await expect(page.getByText(/due date/i).locator('visible=true').last()).toBeVisible();
    await page.goto('brindlebill/invoices.html');
    await expect(page.getByRole('button', { name: /^Draft \(1\)$/ })).toBeVisible();
  });

  test('void: asks first, "No" keeps the invoice, "Yes" voids it', async ({ page }) => {
    await page.goto('brindlebill/invoices.html');
    await page.getByTestId('view-inv-1042').click();
    const view = page.getByRole('dialog', { name: 'INV-1042' });
    await view.getByRole('button', { name: 'Void' }).click();
    let confirm = page.locator('dialog#confirm');
    await expect(confirm).toBeVisible();
    await confirm.getByRole('button', { name: /no|keep|cancel|back/i }).first().click();
    await expect(page.getByRole('row', { name: /INV-1042/ })).toContainText('Sent');
    await page.getByTestId('view-inv-1042').click();
    await view.getByRole('button', { name: 'Void' }).click();
    await confirm.getByRole('button', { name: /^void/i }).click();
    await expect(page.getByRole('row', { name: /INV-1042/ })).toContainText('Void');
  });

  test('delete client: refused while the client has unpaid invoices', async ({ page }) => {
    await page.goto('brindlebill/clients.html');
    await page.getByRole('button', { name: 'Delete client Birchloop Press' }).click();
    await expect(page.getByText('Cannot delete this client. Resolve unpaid or draft invoices first: INV-1042.')).toBeVisible();
    await page.goto('brindlebill/clients.html');
    await expect(page.getByRole('button', { name: 'Delete client Birchloop Press' })).toBeVisible();
  });

  test('export CSV: a real file with every invoice', async ({ page }) => {
    await page.goto('brindlebill/invoices.html');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('export-csv').click()]);
    expect(dl.suggestedFilename()).toMatch(/\.csv$/);
    const rows = fs.readFileSync(await dl.path(), 'utf8').trim().split(/\r?\n/);
    expect(rows.length).toBe(11); // header + 10 invoices
    expect(rows.join('\n')).toContain('INV-1042');
  });

  test('sample invoice PDF opens and shows the total', async ({ page }) => {
    await page.goto('brindlebill/settings.html');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download sample invoice PDF' }).click()]);
    const pdf = await readPdf(fs.readFileSync(await dl.path()));
    expect(pdf.text).toContain('Invoice INV-1042');
    expect(pdf.text).toContain('2,090.50');
  });

  test('logo upload: wrong type and files over 1 MB are refused', async ({ page }) => {
    await page.goto('brindlebill/settings.html');
    const input = page.getByTestId('business-logo');
    await input.setInputFiles({ name: 'logo.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image') });
    await expect(page.getByText('Choose PNG or SVG.')).toBeVisible();
    const big = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(1_200_000)]);
    await input.setInputFiles({ name: 'big.png', mimeType: 'image/png', buffer: big });
    await expect(page.getByText(/1 MB/).locator('visible=true').last()).toBeVisible();
  });

  test('delete workspace: will not run until DELETE is typed; "No" keeps everything', async ({ page }) => {
    await page.goto('brindlebill/settings.html');
    await page.getByTestId('delete-workspace').click();
    const confirm = page.getByRole('dialog', { name: 'Delete workspace?' });
    await confirm.getByRole('button', { name: 'Delete workspace' }).click();
    await expect(confirm).toBeVisible();
    await expect(confirm.getByRole('textbox', { name: 'Type DELETE to erase this workspace' })).toHaveAttribute('aria-invalid', 'true');
    await confirm.getByRole('button', { name: 'No, go back' }).click();
    await page.reload();
    await expect(page.getByRole('textbox', { name: 'Business name' })).toHaveValue('Tidepaper Studio');
  });
});
