import assert from 'node:assert/strict';

// Exercise the available interface: explicit preview controls on narrow/touch
// layouts, title attention on a wide mouse layout. Never click hidden controls.
export async function selectIndexPiece(page, index, { keyboard = false } = {}) {
  const control = page.locator(`.writing-index [data-preview="${index}"]`);
  if (await control.isVisible()) {
    const narrow = await page.evaluate(() => matchMedia('(max-width:800px)').matches);
    if (narrow && await control.getAttribute('aria-expanded') === 'true') return;
    if (keyboard) {
      await control.focus();
      await page.keyboard.press('Enter');
    } else if (await page.evaluate(() => navigator.maxTouchPoints > 0)) {
      await control.tap();
    } else {
      await control.click();
    }
    return;
  }

  const title = page.locator(`.writing-index [data-entry="${index}"] .title-link`);
  if (keyboard) {
    await title.focus();
    return;
  }
  await title.scrollIntoViewIfNeeded();
  const box = await title.boundingBox();
  assert.ok(box, 'Selected title must have visible geometry');
  // Multiple real movement samples exercise the site's intentional-movement
  // guard, which ignores a pointer event without a previous position.
  await page.mouse.move(box.x + box.width * .45, box.y + Math.min(28, box.height * .2), { steps: 3 });
}
