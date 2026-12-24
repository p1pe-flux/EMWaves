import { expect, test, type Locator, type Page } from '@playwright/test';

const route = '/#/labs/dielectric-layers';

function construction(page: Page) {
  return page.getByRole('region', { name: 'Dielectric layer construction' });
}

async function completeStep(section: Locator, button: 'Next' | 'Previous', target: number) {
  await section.getByRole('button', { name: button, exact: true }).click();
  await expect(section).toHaveAttribute('data-stage', String(target));
  await expect(section).toHaveAttribute('aria-busy', 'false');
}

async function coordinate(section: Locator) {
  return Number(await section.locator('.dielectric-diagram__plane').getAttribute('data-reading-x'));
}

async function reflection(section: Locator) {
  return section.locator('[data-chart-marker="dielectric-reading"]').evaluate(marker => ({
    re: Number(marker.getAttribute('data-re')),
    im: Number(marker.getAttribute('data-im')),
  }));
}

test('the exercise changes reference at a fixed interface and retraces it on Previous', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(route);
  const section = construction(page);
  await expect(section.getByRole('button', { name: 'Previous' })).toBeDisabled();
  const exitX = await coordinate(section);
  expect((await reflection(section)).re).toBeCloseTo(-1 / 3, 10);
  await completeStep(section, 'Next', 1);
  const interfaceX = await coordinate(section);
  expect(interfaceX).toBeLessThan(exitX);
  expect((await reflection(section)).re).toBeCloseTo(1 / 3, 10);
  await completeStep(section, 'Next', 2);
  expect(await coordinate(section)).toBe(interfaceX);
  expect((await reflection(section)).re).toBeCloseTo(7 / 9, 10);
  await expect(section.locator('[data-chart-circle="layer-reflection-circle"]')).toHaveCount(0);
  await expect(section.locator('[data-chart-path="layer-reference-change"]')).toHaveCount(1);
  await completeStep(section, 'Previous', 1);
  expect(await coordinate(section)).toBe(interfaceX);
  expect((await reflection(section)).re).toBeCloseTo(1 / 3, 10);
  await completeStep(section, 'Next', 2);
  await completeStep(section, 'Next', 3);
  const entranceX = await coordinate(section);
  expect(entranceX).toBeLessThan(interfaceX);
  await completeStep(section, 'Next', 4);
  expect(await coordinate(section)).toBe(entranceX);
  await completeStep(section, 'Next', 5);
  const final = await reflection(section);
  expect(final.re).toBeCloseTo(-195 / 389, 10);
  expect(final.im).toBeCloseTo(-252 / 389, 10);
  await expect(section.getByRole('button', { name: 'Next' })).toBeDisabled();
  await page.getByRole('combobox').selectOption('es');
  await expect(page.getByRole('heading', { name: 'Leer la reflexión en la entrada' })).toBeVisible();
  await expect(page.locator('.dielectric-construction')).toHaveAttribute('data-stage', '5');
  await page.getByRole('button', { name: 'Reiniciar' }).press('Enter');
  await expect(page.locator('.dielectric-construction')).toHaveAttribute('data-stage', '0');
});

test('invalid parameters clear stale results, zero-width layers collapse, and Reset restores the exercise', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(route);
  const section = construction(page);
  await completeStep(section, 'Next', 1);
  const eta3 = page.getByRole('spinbutton', { name: 'Relative wave impedance of layer 3' });
  await eta3.fill('0');
  await expect(page.getByRole('alert')).toContainText('positive');
  await expect(section).toHaveCount(0);
  await eta3.fill('2');
  await expect(section).toHaveAttribute('data-stage', '0');
  for (const layer of [2, 3]) {
    await page.getByRole('spinbutton', { name: 'Thickness in wavelengths of layer ' + layer }).fill('0');
  }
  const fixedPlane = await coordinate(section);
  for (let step = 1; step <= 5; step++) {
    await completeStep(section, 'Next', step);
    expect(await coordinate(section)).toBe(fixedPlane);
  }
  expect(await reflection(section)).toEqual({ re: 0, im: 0 });
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(section).toHaveAttribute('data-stage', '0');
  await expect(page.getByRole('spinbutton', { name: 'Thickness in wavelengths of layer 3' })).toHaveValue('0.75');
  expect(await coordinate(section)).toBeGreaterThan(fixedPlane);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator('.formula--error, .katex-error')).toHaveCount(0);
});

test('a moving plane and its Smith marker follow the same phase through the slab', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await page.goto(route);
  const section = construction(page);
  await expect(section).toHaveAttribute('data-stage', '0');
  await page.clock.pauseAt(new Date('2026-01-01T00:10:00Z'));
  const exit = await coordinate(section);
  const layer = section.locator('g[data-medium="3"] rect');
  const width = Number(await layer.getAttribute('width'));
  await section.getByRole('button', { name: 'Next' }).press('Enter');
  await page.clock.runFor(1200);
  const distanceInWavelengths = 0.75 * (exit - await coordinate(section)) / width;
  expect(distanceInWavelengths).toBeGreaterThan(0);
  expect(distanceInWavelengths).toBeLessThan(0.75);
  const gamma = await reflection(section);
  expect(gamma.re).toBeCloseTo(-Math.cos(4 * Math.PI * distanceInWavelengths) / 3, 9);
  expect(gamma.im).toBeCloseTo(Math.sin(4 * Math.PI * distanceInWavelengths) / 3, 9);
  await page.clock.runFor(3000);
  await expect(section).toHaveAttribute('aria-busy', 'false');
  const interfaceX = await coordinate(section);
  const physicalImpedance = section.locator('.dielectric-readings annotation').last();
  const fixedValue = await physicalImpedance.textContent();
  await section.getByRole('button', { name: 'Next' }).press('Enter');
  await expect(section.locator('[data-chart-circle="layer-reflection-circle"]')).toHaveCount(0);
  await page.clock.runFor(650);
  const newGamma = await reflection(section);
  expect(newGamma.re).toBeGreaterThan(1 / 3);
  expect(newGamma.re).toBeLessThan(7 / 9);
  expect(await coordinate(section)).toBe(interfaceX);
  expect(await physicalImpedance.textContent()).toBe(fixedValue);
});
