import { test, expect } from '@playwright/test';

test('SignSync demo health-check', async ({ page })=>{
  await page.goto('http://localhost:3000/meet/demo');
  
  // Wait for page to load
  await page.waitForSelector('.meet-shell', { timeout: 10000 });
  
  // Click Run Demo button
  await page.getByRole('button', { name: /Run Demo/i }).click();
  
  // Wait for caption cards to appear (both SIGN and VOICE rails)
  await expect(page.locator('.caption-card')).toHaveCount(2, { timeout: 15000 });
  
  // Verify both rails have content
  const signCard = page.locator('.captions-left .caption-card');
  const voiceCard = page.locator('.captions-right .caption-card');
  
  await expect(signCard).toBeVisible({ timeout: 5000 });
  await expect(voiceCard).toBeVisible({ timeout: 5000 });
  
  // Check that demo status shows success
  await expect(page.locator('.debug-badge')).toContainText(/Demo/, { timeout: 15000 });
});

