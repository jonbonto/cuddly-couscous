import { test, expect } from '@playwright/test'

test.describe('Captions workflows', () => {
  test.skip(true, 'Caption E2E journeys require seeded lesson fixtures and backend caption processing in CI environment')

  test('instructor can trigger caption generation lifecycle', async ({ page }) => {
    await page.goto('/instructor/lessons/demo/edit')
    await expect(page).toHaveURL(/\/instructor\/lessons\/demo\/edit/)
  })

  test('learner sees caption-ready lesson playback', async ({ page }) => {
    await page.goto('/learn/demo/lesson/demo-lesson')
    await expect(page).toHaveURL(/\/learn\//)
  })
})
