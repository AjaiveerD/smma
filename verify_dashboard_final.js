const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  try {
    console.log('Logging in...');
    await page.goto('http://localhost:3000/login');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');

    await page.waitForURL('http://localhost:3000/dashboard');
    console.log('On dashboard');

    await page.screenshot({ path: 'dashboard_final.png' });

    // Check if error message is gone
    const content = await page.content();
    if (content.includes('PrismaClientKnownRequestError')) {
      console.log('Error still present!');
    } else {
      console.log('Error cleared!');
    }

  } catch (err) {
    console.error(err);
  } finally {
    await browser.close();
  }
})();
