
import { chromium } from 'playwright';

async function main() {
  const browser = await chromium.launch({ headless: false });

  try {
    const page = await browser.newPage();

    await page.goto(
      'https://testingurl.dev/scraping/ecommerce/product/1',
      { waitUntil: 'domcontentloaded' }
    );

    await page.locator('body').waitFor();

    const pageInfo = await page.evaluate(() => {
      return {
        pageTitle: document.title,
        pageUrl: window.location.href,
        pageContent: document.body.innerText,
      };
    });

    console.log('EXTERNAL STORE PAGE INSPECTION:');
    console.log(JSON.stringify(pageInfo, null, 2));

    await page.screenshot({
      path: 'reports/external-store-product.png',
      fullPage: true,
    });

    console.log('External store inspection completed successfully.');
  } catch (error) {
    console.error('Failed to inspect the external store:', error);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main();
