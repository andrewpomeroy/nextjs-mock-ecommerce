import { test, expect } from '@playwright/test';
import { PerformanceHelper } from './utils/performance-helper';
import { NavigationHelper } from './utils/navigation-helper';

test.describe('ShopNext - User Journey Performance Tests', () => {
  let performanceHelper: PerformanceHelper;
  let navigationHelper: NavigationHelper;

  test.beforeEach(async ({ page }) => {
    performanceHelper = new PerformanceHelper(page);
    navigationHelper = new NavigationHelper(page, performanceHelper);
  });

  test.afterEach(async () => {
    performanceHelper.saveMetrics(`user-journey-${Date.now()}.json`);
  });

  test('Complete shopping journey performance', async ({ page }) => {
    console.log('🛍️  Starting complete shopping journey performance test');

    // Step 1: Home page entry
    await performanceHelper.trackInteraction('Navigation', 'Home page entry', async () => {
      await page.goto('/');
      await performanceHelper.waitForPageLoad([
        'header',
        '.hero, h1',
        '.grid, .categories',
        'footer'
      ]);
    });

    const homeMetrics = await performanceHelper.collectPageMetrics('Home (Journey)', '/', 'desktop');

    // Step 2: Browse categories from home
    await performanceHelper.trackInteraction('Navigation', 'Browse categories', async () => {
      // Look for and click on electronics category
      const electronicsLink = page.locator('a[href*="/category/electronics"], .category-card:has-text("Electronics")').first();

      if (await electronicsLink.isVisible()) {
        await electronicsLink.click();
      } else {
        // Fallback: navigate directly
        await page.goto('/category/electronics');
      }

      await performanceHelper.waitForPageLoad([
        'h1, .category-header',
        '.products-grid',
        '.product-card'
      ]);
    });

    const categoryMetrics = await performanceHelper.collectPageMetrics('Electronics Category (Journey)', '/category/electronics', 'desktop');

    // Step 3: View product details
    await performanceHelper.trackInteraction('Product Discovery', 'View product details', async () => {
      // Click on first available product
      const firstProduct = page.locator('.product-card, [data-testid="product-card"]').first();
      await firstProduct.click();

      await performanceHelper.waitForPageLoad([
        '.product-detail, [data-testid="product-detail"]',
        '.product-images, [data-testid="product-gallery"]',
        '.add-to-cart-button'
      ]);
    });

    // Get current URL to determine which product we're viewing
    const currentUrl = page.url();
    const productSlug = currentUrl.split('/product/')[1] || 'unknown-product';
    const productMetrics = await performanceHelper.collectPageMetrics(`Product Detail (${productSlug})`, currentUrl, 'desktop');

    // Step 4: Add to cart interaction
    await performanceHelper.trackInteraction('Shopping', 'Add product to cart', async () => {
      // Try to change quantity first
      const quantityInput = page.locator('.quantity-input, input[type="number"]').first();
      if (await quantityInput.isVisible()) {
        await quantityInput.fill('2');
        await page.waitForTimeout(300);
      }

      // Add to cart
      const addToCartButton = page.locator('.add-to-cart-button, button:has-text("Add to Cart")').first();
      await addToCartButton.click();
      await page.waitForTimeout(1000); // Wait for cart state update
    });

    // Step 5: View cart
    await performanceHelper.trackInteraction('Navigation', 'View shopping cart', async () => {
      // Navigate to cart - try cart link first, then direct navigation
      const cartLink = page.locator('a[href="/cart"], .cart-link, [data-testid="cart-link"]').first();

      if (await cartLink.isVisible()) {
        await cartLink.click();
      } else {
        await page.goto('/cart');
      }

      await performanceHelper.waitForPageLoad([
        '.cart-container, [data-testid="cart"]',
        '.cart-items, .cart-item, .empty-cart'
      ]);
    });

    const cartMetrics = await performanceHelper.collectPageMetrics('Cart (Journey)', '/cart', 'desktop');

    // Step 6: Cart interactions
    await performanceHelper.trackInteraction('Shopping', 'Modify cart contents', async () => {
      // Try to update quantity
      const quantitySelector = page.locator('.quantity-selector input, .quantity-input').first();
      if (await quantitySelector.isVisible()) {
        await quantitySelector.fill('3');
        await page.waitForTimeout(500);
      }

      // Scroll to see order summary
      await page.evaluate(() => {
        const summary = document.querySelector('.order-summary, .cart-summary');
        if (summary) {
          summary.scrollIntoView({ behavior: 'smooth' });
        }
      });
      await page.waitForTimeout(1000);
    });

    // Journey performance analysis
    const journeyMetrics = [homeMetrics, categoryMetrics, productMetrics, cartMetrics];
    const totalJourneyTime = journeyMetrics.reduce((sum, metric) => sum + metric.metrics.Load, 0);

    console.log(`📈 Complete journey performance:`);
    console.log(`   Total journey time: ${totalJourneyTime.toFixed(0)}ms`);
    console.log(`   Average FCP: ${journeyMetrics.reduce((sum, m) => sum + m.metrics.FCP, 0) / journeyMetrics.length}ms`);
    console.log(`   Average LCP: ${journeyMetrics.reduce((sum, m) => sum + m.metrics.LCP, 0) / journeyMetrics.length}ms`);

    // Assert journey performance
    expect(totalJourneyTime, 'Complete journey should finish within reasonable time').toBeLessThan(15000); // 15 seconds total
    expect(journeyMetrics.length, 'Should have completed all journey steps').toBe(4);

    console.log('✅ Shopping journey performance test completed');
  });

  test('Realistic browsing simulation', async ({ page }) => {
    console.log('👤 Starting realistic browsing simulation');

    // Track the complete browsing session
    await performanceHelper.trackInteraction('User Session', 'Complete browsing session', async () => {
      await navigationHelper.simulateRealisticBrowsing();
    });

    // Collect final metrics
    const finalMetrics = await performanceHelper.collectPageMetrics('Browsing Session End', page.url(), 'desktop');

    console.log('📊 Browsing session performance:');
    console.log(`   Session ended at: ${finalMetrics.url}`);
    console.log(`   Total interactions: ${finalMetrics.interactions.length}`);
    console.log(`   Average interaction time: ${finalMetrics.interactions.length > 0 ?
      finalMetrics.interactions.reduce((sum, i) => sum + i.duration, 0) / finalMetrics.interactions.length : 0}ms`);

    expect(finalMetrics.interactions.length, 'Should have performed multiple interactions').toBeGreaterThan(5);

    console.log('✅ Realistic browsing simulation completed');
  });

  test('Mobile user journey', async ({ page }) => {
    console.log('📱 Testing mobile user journey');

    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Mobile-optimized journey
    await performanceHelper.trackInteraction('Mobile Navigation', 'Mobile home page', async () => {
      await page.goto('/');
      await performanceHelper.waitForPageLoad(['header', '.hero, h1']);
    });

    const mobileHomeMetrics = await performanceHelper.collectPageMetrics('Home (Mobile)', '/', 'mobile');

    // Test mobile navigation menu
    await performanceHelper.trackInteraction('Mobile Interaction', 'Mobile menu toggle', async () => {
      const menuToggle = page.locator('.hamburger, .menu-toggle, button[aria-label*="menu"]').first();
      if (await menuToggle.isVisible()) {
        await menuToggle.click();
        await page.waitForTimeout(300);
        await menuToggle.click(); // Close it
        await page.waitForTimeout(300);
      }
    });

    // Mobile category browsing
    await performanceHelper.trackInteraction('Mobile Navigation', 'Mobile category browsing', async () => {
      await page.goto('/category/electronics');
      await performanceHelper.waitForPageLoad(['.products-grid', '.product-card']);
    });

    const mobileCategoryMetrics = await performanceHelper.collectPageMetrics('Electronics (Mobile)', '/category/electronics', 'mobile');

    // Mobile performance assertions
    performanceHelper.assertPerformanceThresholds(mobileHomeMetrics, {
      FCP: 3000, // Mobile can be slower
      LCP: 4000,
      CLS: 0.15,
      LoadTime: 5000,
    });

    performanceHelper.assertPerformanceThresholds(mobileCategoryMetrics, {
      FCP: 2000,
      LCP: 3000,
      CLS: 0.1,
      LoadTime: 4000,
    });

    console.log('✅ Mobile user journey completed');
  });

  test('Performance under load simulation', async ({ page }) => {
    console.log('⚡ Simulating performance under load');

    // Simulate multiple rapid page transitions
    const pages = ['/', '/products', '/category/electronics', '/category/clothing'];
    const loadMetrics = [];

    for (let i = 0; i < 2; i++) { // 2 full cycles
      for (const pagePath of pages) {
        await performanceHelper.trackInteraction('Load Test', `Rapid navigation cycle ${i + 1}`, async () => {
          await page.goto(pagePath);
          await page.waitForLoadState('domcontentloaded');
          await page.waitForTimeout(100); // Very short wait to simulate rapid browsing
        });

        const metrics = await performanceHelper.collectPageMetrics(
          `Load Test - ${pagePath} (Cycle ${i + 1})`,
          pagePath,
          'desktop'
        );
        loadMetrics.push(metrics);
      }
    }

    // Analyze performance degradation
    const firstCycleAvgLCP = loadMetrics.slice(0, 4).reduce((sum, m) => sum + m.metrics.LCP, 0) / 4;
    const secondCycleAvgLCP = loadMetrics.slice(4, 8).reduce((sum, m) => sum + m.metrics.LCP, 0) / 4;

    console.log(`📈 Load test results:`);
    console.log(`   First cycle avg LCP: ${firstCycleAvgLCP.toFixed(0)}ms`);
    console.log(`   Second cycle avg LCP: ${secondCycleAvgLCP.toFixed(0)}ms`);
    console.log(`   Performance degradation: ${((secondCycleAvgLCP - firstCycleAvgLCP) / firstCycleAvgLCP * 100).toFixed(1)}%`);

    // Assert that performance doesn't degrade significantly
    const degradation = (secondCycleAvgLCP - firstCycleAvgLCP) / firstCycleAvgLCP;
    expect(degradation, 'Performance should not degrade significantly under load').toBeLessThan(0.5); // Less than 50% degradation

    console.log('✅ Load simulation completed');
  });
});