import { expect, test } from '@playwright/test'

const courseId = process.env.E2E_COURSE_ID
const quizId = process.env.E2E_QUIZ_ID

test.describe('Learn quiz journey', () => {
  test.skip(!courseId || !quizId, 'Set E2E_COURSE_ID and E2E_QUIZ_ID to run quiz journey test.')

  test('loads quiz page and shows submit action', async ({ page }) => {
    await page.goto(`/learn/${courseId}/quiz/${quizId}`)

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('button', { name: /submit quiz/i })).toBeVisible()
  })
})
