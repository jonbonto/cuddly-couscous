import { expect, test } from '@playwright/test'

const courseId = process.env.E2E_COURSE_ID

test.describe('Learn overview journey', () => {
  test.skip(!courseId, 'Set E2E_COURSE_ID to run overview journey test.')

  test('shows course overview and allows continue action', async ({ page }) => {
    await page.goto(`/learn/${courseId}`)

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('button', { name: /resume lesson|start course/i })).toBeVisible()
  })
})
