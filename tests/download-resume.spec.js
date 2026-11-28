// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * Acceptance criteria: one click on "Download Resume" downloads BOTH the
 * latest CV PDF and the Skill Matrix spreadsheet. The link itself keeps a
 * plain href+download to the PDF so it still works without JavaScript; JS adds
 * the second (spreadsheet) download. Both files must actually be served.
 */

const PDF = 'docs/Arjun-Ghosh-September-2026-LinkedIn.pdf';
const XLSX = 'docs/Arjun-Ghosh-Skill-Matrix-v6.xlsx';

test.describe('AC-3 download resume button', () => {
  test('link is a no-JS download of the CV PDF', async ({ page }) => {
    await page.goto('/index.html');
    const link = page.locator('a.btn-premium-resume');
    await expect(link).toHaveAttribute('href', './' + PDF);
    await expect(link).toHaveAttribute('download', /.+/);
  });

  test('one click downloads both the CV PDF and the Skill Matrix', async ({ page }) => {
    await page.goto('/index.html');
    const names = [];
    page.on('download', (d) => names.push(d.suggestedFilename()));
    await page.locator('a.btn-premium-resume').click();
    await expect.poll(() => names.length, { timeout: 10000 }).toBe(2);
    expect(names.sort()).toEqual([
      'Arjun-Ghosh-September-2026-LinkedIn.pdf',
      'Arjun-Ghosh-Skill-Matrix-v6.xlsx',
    ].sort());
  });

  for (const [path, type] of [[PDF, 'pdf'], [XLSX, 'sheet']]) {
    test(`${path} is served (HTTP 200)`, async ({ page }) => {
      const res = await page.request.get('/' + path);
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type']).toContain(type);
    });
  }
});
