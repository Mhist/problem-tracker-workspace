import { chromium } from 'playwright'

const browser = await chromium.launch({
  headless: true
})

const page = await browser.newPage()
const email = `check-${Date.now()}@example.com`

try {
  await page.goto('http://127.0.0.1:5173/register', {
    waitUntil: 'networkidle'
  })

  await page.getByLabel('姓名').fill('mhist')
  await page.getByLabel('邮箱').fill(email)
  await page.getByLabel('密码', { exact: true }).fill('Password123')
  await page.getByLabel('确认密码').fill('Password123')
  await page.getByRole('button', { name: '创建账号' }).click()

  await page.waitForURL('http://127.0.0.1:5173/', {
    timeout: 10000
  })

  await page.screenshot({
    path: 'W:/codexProjectWorkspace/frontend/register-success.png',
    fullPage: true
  })

  console.log(
    JSON.stringify(
      {
        success: true,
        url: page.url(),
        email
      },
      null,
      2
    )
  )
} finally {
  await browser.close()
}
