import { expect, test } from '@playwright/test'

const courseId = process.env.E2E_COURSE_ID
const lessonId = process.env.E2E_LESSON_ID

test.describe('Learn lesson journey', () => {
  test.skip(!courseId || !lessonId, 'Set E2E_COURSE_ID and E2E_LESSON_ID to run lesson journey test.')

  test('opens lesson page and displays lesson content shell', async ({ page }) => {
    await page.goto(`/learn/${courseId}/lesson/${lessonId}`)

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('button', { name: /mark as complete|previous lesson|next lesson/i })).toBeVisible()
  })
})
