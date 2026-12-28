// Willowwake Physio (fictional clinic booking sample): completed tests written from the real DOM.
// The clock is fixed to Mon Dec 28, 2026, 13:30 Toronto time so "today" and "within 24 hours" are stable.
import { test, expect, Page } from '@playwright/test';
import fs from 'node:fs';
import { readPdf } from './support/pdf';

test.use({ timezoneId: 'America/Toronto', locale: 'en-CA' });
test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-28T13:30:00-05:00') });
});

async function toDetails(page: Page, day = 'Dec 29, 2026', slot = 'slot-10-00') {
  await page.goto('willowwake-physio/book.html');
  await page.getByTestId('choose-service-1').check();
  await page.getByTestId('next-step').click();
  await page.getByRole('button', { name: day }).click();
  await page.getByTestId(slot).click();
  await page.getByTestId('next-step').click();
}
async function fillDetails(page: Page) {
  await page.getByTestId('patient-name').fill('Robin Testwell');
  await page.getByTestId('contact-email').fill('robin@example.com');
  await page.getByTestId('mobile-number').fill('416-555-0145');
  await page.getByRole('textbox', { name: 'Date of birth' }).fill('1990-04-12');
  await page.getByTestId('booking-consent').check();
}

test.describe('Willowwake Physio', () => {
  test('booking: times that already passed today cannot be chosen', async ({ page }) => {
    await page.goto('willowwake-physio/book.html');
    await page.getByTestId('next-step').click();
    await page.getByRole('button', { name: 'Dec 28, 2026' }).click();
    // It is 13:30, so 09:00 is in the past
    await expect(page.getByTestId('slot-09-00')).toBeDisabled();
  });

  test('booking: details are checked before review', async ({ page }) => {
    await toDetails(page);
    await page.getByTestId('next-step').click();
    await expect(page.getByTestId('patient-name')).toHaveAttribute('aria-invalid', 'true');
    await page.getByTestId('mobile-number').fill('call me');
    await page.getByTestId('next-step').click();
    await expect(page.getByText('Enter a ten-digit Canadian phone number.')).toBeVisible();
  });

  test('booking: a complete booking appears under upcoming appointments', async ({ page }) => {
    await toDetails(page);
    await fillDetails(page);
    await page.getByTestId('next-step').click();
    await page.getByTestId('confirm-booking').click();
    await page.getByRole('dialog', { name: 'Confirm this visit?' }).getByRole('button', { name: 'Confirm visit' }).click();
    await expect(page.getByRole('heading', { name: 'Visit booked' })).toBeVisible();
    await page.goto('willowwake-physio/appointments.html');
    await expect(page.getByRole('button', { name: 'Upcoming (3)' })).toBeVisible();
    await expect(page.getByText(/Dec 29, 2026 at 10:00/)).toBeVisible();
  });

  test('booking offline: clear message, nothing lost, one booking after reconnecting', async ({ page, context }) => {
    await toDetails(page);
    await fillDetails(page);
    await page.getByTestId('next-step').click();
    await context.setOffline(true);
    await page.getByTestId('confirm-booking').click();
    await expect(page.getByText(/offline/i).locator('visible=true').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Review your visit' })).toBeVisible();
    await context.setOffline(false);
    await page.getByTestId('confirm-booking').click();
    await page.getByRole('dialog', { name: 'Confirm this visit?' }).getByRole('button', { name: 'Confirm visit' }).click();
    await expect(page.getByRole('heading', { name: 'Visit booked' })).toBeVisible();
    await page.goto('willowwake-physio/appointments.html');
    await expect(page.getByRole('button', { name: 'Upcoming (3)' })).toBeVisible();
  });

  test('cancel within 24 hours: policy and $35 fee are shown, "No" keeps it', async ({ page }) => {
    await page.goto('willowwake-physio/appointments.html');
    const today = page.getByRole('article').filter({ hasText: 'Dec 28, 2026 at 14:00' });
    await today.getByRole('button', { name: 'Cancel appointment' }).click();
    const confirm = page.locator('dialog#confirm');
    await expect(confirm).toContainText('$35');
    await confirm.getByRole('button', { name: /no|keep|back/i }).first().click();
    await expect(page.getByRole('button', { name: 'Upcoming (2)' })).toBeVisible();
  });

  test('pre-visit form PDF opens and is the intake form', async ({ page }) => {
    await page.goto('willowwake-physio/forms.html');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('download-form').click()]);
    const pdf = await readPdf(fs.readFileSync(await dl.path()));
    expect(pdf.text).toContain('Pre-visit intake form');
  });

  test('form upload: wrong type, empty and corrupt PDFs are refused; a valid PDF is listed and removable', async ({ page }) => {
    await page.goto('willowwake-physio/forms.html');
    const up = async (name: string, mime: string, buf: Buffer) => {
      await page.getByTestId('upload-document').setInputFiles({ name, mimeType: mime, buffer: buf });
      await page.getByTestId('submit-document').click();
    };
    const pdf = fs.readFileSync('/home/claude/samples-work/samples/willowwake-physio/assets/willowwake-intake.pdf');
    await up('notes.txt', 'text/plain', Buffer.from('hello'));
    await expect(page.getByText(/PDF/).and(page.locator('[role=alert], .error, .field-error')).first()).toBeVisible();
    await up('empty.pdf', 'application/pdf', Buffer.alloc(0));
    await expect(page.getByText(/empty/i).locator('visible=true').first()).toBeVisible();
    await up('broken.pdf', 'application/pdf', Buffer.from('%PDF-1.4 broken'));
    await expect(page.getByText(/could not be read|corrupt|damaged/i).locator('visible=true').first()).toBeVisible();
    await up('intake-robin.pdf', 'application/pdf', pdf);
    const list = page.getByRole('main');
    await expect(list.getByText('intake-robin.pdf')).toBeVisible();
    await page.getByRole('button', { name: 'Remove intake-robin.pdf' }).click();
    const confirm = page.getByRole('dialog', { name: 'Remove this file?' });
    await confirm.getByRole('button', { name: /remove/i }).click();
    await expect(list.getByText('intake-robin.pdf')).toBeHidden();
  });
});
