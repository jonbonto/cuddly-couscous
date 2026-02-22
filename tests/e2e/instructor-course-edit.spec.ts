import { test, expect } from '@playwright/test'

const courseId = process.env.E2E_INSTRUCTOR_COURSE_ID
const token = process.env.E2E_AUTH_TOKEN || process.env.E2E_INSTRUCTOR_TOKEN

// Skipped by default in local dev unless env vars provided and backend seeded
test.skip(!courseId || !token, 'Set E2E_INSTRUCTOR_COURSE_ID and E2E_AUTH_TOKEN to run instructor course-edit tests.')

test('instructor can open course edit and see modules panel (and add module)', async ({ page }) => {
  // set auth cookie to simulate instructor session
  await page.context().addCookies([
    { name: 'sinau_auth_token', value: token as string, domain: 'localhost', path: '/' },
  ])

  await page.goto(`/instructor/courses/${courseId}/edit`)
  await expect(page.locator('text=Modules')).toBeVisible()

  // open create module UI
  await page.click('text=+ Add module')
  await page.fill('input[placeholder="Module title"]', 'E2E Module')
  await page.click('text=Add module')

  // verify the new module appears in the list
  await expect(page.locator('text=E2E Module')).toBeVisible()
})