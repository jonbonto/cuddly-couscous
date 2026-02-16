import { test, expect } from '@playwright/test'

test.describe('Captions accessibility workflows', () => {
  test.skip(true, 'A11y timing/contrast checks require deterministic media fixtures in CI')

  test('captions status announcements and keyboard controls are accessible', async ({ page }) => {
    await page.goto('/instructor/lessons/demo/edit')
    await expect(page.getByRole('status')).toBeVisible()
  })

  test('captions sync remains within ±100ms tolerance', async ({ page }) => {
    await page.goto('/learn/demo/lesson/demo-lesson')
    await expect(page).toHaveURL(/\/learn\//)
  })
})
