import { expect, test } from '@playwright/test'

test.describe('Theme toggle', () => {
  test('user can toggle between light and dark mode', async ({ page }) => {
    await page.goto('/')

    const html = page.locator('html')

    const darkModeButton = page.getByRole('button', { name: /switch to dark mode/i })
    await expect(darkModeButton).toBeVisible()

    await darkModeButton.click()
    await expect(html).toHaveClass(/dark/)

    const lightModeButton = page.getByRole('button', { name: /switch to light mode/i })
    await expect(lightModeButton).toBeVisible()

    await lightModeButton.click()
    await expect(html).not.toHaveClass(/dark/)
  })
})
