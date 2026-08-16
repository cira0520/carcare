const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 }
  });
  const page = await context.newPage();

  const consoleMessages = [];
  const errors = [];

  // Listen to console events
  page.on('console', msg => {
    const type = msg.type();
    const text = msg.text();
    consoleMessages.push({ type, text });
    console.log(`[CONSOLE ${type.toUpperCase()}] ${text}`);
  });

  // Listen to page errors
  page.on('pageerror', error => {
    errors.push(error.message);
    console.log(`[PAGE ERROR] ${error.message}`);
  });

  // Navigate to the page
  await page.goto('http://127.0.0.1:3000/en', { waitUntil: 'networkidle' });
  
  // Wait a bit for any delayed logs
  await page.waitForTimeout(2000);

  // Scroll to find the "Built for drivers, workshops & fleets" section
  console.log('\n=== Looking for "Built for drivers, workshops & fleets" section ===');
  
  // First try to find the exact heading
  const heading = await page.locator('text="Built for drivers, workshops & fleets"').first();
  const headingCount = await page.locator('text="Built for drivers, workshops & fleets"').count();
  console.log(`Found ${headingCount} instances of "Built for drivers, workshops & fleets"`);

  if (headingCount > 0) {
    // Scroll to it
    await heading.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
  }

  // Take screenshot of the full page first
  await page.screenshot({ path: '/tmp/landing-desktop-full.png', fullPage: true });
  console.log('\nFull page screenshot saved to: /tmp/landing-desktop-full.png');

  // Now look for sections with cards
  const sections = await page.locator('section, div[class*="section"]').all();
  console.log(`\nFound ${sections.length} sections, looking for one with Driver/Workshop/Fleet cards...`);

  for (let i = 0; i < sections.length; i++) {
    const section = sections[i];
    const text = await section.textContent();
    
    if (text.includes('Built for drivers, workshops & fleets') && 
        (text.includes('Workshop') || text.includes('Fleet') || text.includes('Private'))) {
      console.log(`\n=== Found target section at index ${i} ===`);
      await section.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      
      const boundingBox = await section.boundingBox();
      if (boundingBox) {
        await page.screenshot({ 
          path: '/tmp/trust-section.png',
          clip: boundingBox
        });
        console.log('Trust section screenshot saved to: /tmp/trust-section.png');
      }
      break;
    }
  }

  // Summary
  console.log('\n=== CONSOLE SUMMARY ===');
  console.log(`Total console messages: ${consoleMessages.length}`);
  console.log(`Errors: ${consoleMessages.filter(m => m.type === 'error').length}`);
  console.log(`Warnings: ${consoleMessages.filter(m => m.type === 'warning').length}`);
  console.log(`Page errors: ${errors.length}`);

  if (consoleMessages.filter(m => m.type === 'error').length > 0) {
    console.log('\n=== ERROR DETAILS ===');
    consoleMessages.filter(m => m.type === 'error').forEach((msg, i) => {
      console.log(`${i + 1}. ${msg.text}`);
    });
  }

  if (consoleMessages.filter(m => m.type === 'warning').length > 0) {
    console.log('\n=== WARNING DETAILS ===');
    consoleMessages.filter(m => m.type === 'warning').forEach((msg, i) => {
      console.log(`${i + 1}. ${msg.text}`);
    });
  }

  await browser.close();
})();
