import { test, expect } from '@playwright/test';
import { PerformanceHelper } from './utils/performance-helper';
import { NavigationHelper } from './utils/navigation-helper';

test.describe('ShopNext - Page Performance Tests', () => {
  let performanceHelper: PerformanceHelper;
  let navigationHelper: NavigationHelper;

  test.beforeEach(async ({ page }) => {
    performanceHelper = new PerformanceHelper(page);
    navigationHelper = new NavigationHelper(page, performanceHelper);
  });

  test.afterEach(async () => {
    // Save metrics after each test
    performanceHelper.saveMetrics(`page-performance-${Date.now()}.json`);
  });

  test('Home page performance baseline', async ({ page }) => {
    const homeRoute = navigationHelper.getAllRoutes().find(r => r.name === 'Home Page')!;

    console.log('🏠 Testing Home Page Performance');
    const metrics = await navigationHelper.navigateAndMeasure(homeRoute, 'desktop');

    // Assert performance thresholds for home page
    performanceHelper.assertPerformanceThresholds(metrics, {
      FCP: 2000, // Home page can be a bit slower due to hero images
      LCP: 3000,
      CLS: 0.1,
      LoadTime: 4000,
    });

    // Verify key elements are present
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
    await expect(page.locator('.hero, [data-testid="hero-section"], h1')).toBeVisible();

    console.log(`✅ Home page metrics: FCP=${metrics.metrics.FCP.toFixed(0)}ms, LCP=${metrics.metrics.LCP.toFixed(0)}ms, CLS=${metrics.metrics.CLS.toFixed(3)}`);
  });

  test('All products page performance', async ({ page }) => {
    const productsRoute = navigationHelper.getAllRoutes().find(r => r.name === 'All Products')!;

    console.log('📦 Testing All Products Page Performance');
    const metrics = await navigationHelper.navigateAndMeasure(productsRoute, 'desktop');

    // Assert performance thresholds
    performanceHelper.assertPerformanceThresholds(metrics, {
      FCP: 1500,
      LCP: 2500,
      CLS: 0.05,
      LoadTime: 3000,
    });

    // Verify filtering and sorting elements are present
    await expect(page.locator('.products-grid, [data-testid="products-grid"]')).toBeVisible();
    await expect(page.locator('.product-card')).toHaveCount(8); // Should show all 8 products

    console.log(`✅ Products page metrics: FCP=${metrics.metrics.FCP.toFixed(0)}ms, LCP=${metrics.metrics.LCP.toFixed(0)}ms`);
  });

  test('Category pages performance', async ({ page }) => {
    const categories = ['Electronics Category', 'Clothing Category', 'Books Category', 'Home & Garden Category'];

    for (const categoryName of categories) {
      const categoryRoute = navigationHelper.getAllRoutes().find(r => r.name === categoryName)!;

      console.log(`🏷️  Testing ${categoryName} Performance`);
      const metrics = await navigationHelper.navigateAndMeasure(categoryRoute, 'desktop');

      // Assert performance thresholds for category pages
      performanceHelper.assertPerformanceThresholds(metrics, {
        FCP: 1200,
        LCP: 2000,
        CLS: 0.05,
        LoadTime: 2500,
      });

      // Verify category-specific elements
      await expect(page.locator('h1, .category-header')).toBeVisible();
      await expect(page.locator('.product-card')).toHaveCountGreaterThan(0);

      console.log(`✅ ${categoryName} metrics: FCP=${metrics.metrics.FCP.toFixed(0)}ms, LCP=${metrics.metrics.LCP.toFixed(0)}ms`);

      // Brief pause between categories
      await page.waitForTimeout(500);
    }
  });

  test('Product detail pages performance', async ({ page }) => {
    const productRoutes = [
      navigationHelper.getAllRoutes().find(r => r.name === 'iPhone Product Detail')!,
      navigationHelper.getAllRoutes().find(r => r.name === 'MacBook Product Detail')!,
    ];

    for (const productRoute of productRoutes) {
      console.log(`📱 Testing ${productRoute.name} Performance`);
      const metrics = await navigationHelper.navigateAndMeasure(productRoute, 'desktop');

      // Assert performance thresholds for product pages
      performanceHelper.assertPerformanceThresholds(metrics, {
        FCP: 1000,
        LCP: 1800,
        CLS: 0.05,
        LoadTime: 2000,
      });

      // Verify product detail elements
      await expect(page.locator('.product-detail, [data-testid="product-detail"]')).toBeVisible();
      await expect(page.locator('.add-to-cart-button, button:has-text("Add to Cart")')).toBeVisible();
      await expect(page.locator('.quantity-selector, .quantity-input')).toBeVisible();

      console.log(`✅ ${productRoute.name} metrics: FCP=${metrics.metrics.FCP.toFixed(0)}ms, LCP=${metrics.metrics.LCP.toFixed(0)}ms`);

      await page.waitForTimeout(500);
    }
  });

  test('Shopping cart performance', async ({ page }) => {
    const cartRoute = navigationHelper.getAllRoutes().find(r => r.name === 'Shopping Cart')!;

    console.log('🛒 Testing Shopping Cart Performance');

    // First, add some items to the cart by visiting product pages
    console.log('🔄 Adding items to cart first...');
    await page.goto('/product/iphone-15-pro');
    await page.waitForLoadState('networkidle');

    try {
      await page.locator('.add-to-cart-button, button:has-text("Add to Cart")').first().click();
      await page.waitForTimeout(1000);
    } catch (error) {
      console.log('Could not add iPhone to cart, continuing with empty cart test');
    }

    // Now test cart performance
    const metrics = await navigationHelper.navigateAndMeasure(cartRoute, 'desktop');

    // Assert performance thresholds for cart page
    performanceHelper.assertPerformanceThresholds(metrics, {
      FCP: 800,
      LCP: 1500,
      CLS: 0.03,
      LoadTime: 1500,
    });

    // Verify cart elements are present (could be empty or with items)
    await expect(page.locator('.cart-container, [data-testid="cart"]')).toBeVisible();

    console.log(`✅ Cart page metrics: FCP=${metrics.metrics.FCP.toFixed(0)}ms, LCP=${metrics.metrics.LCP.toFixed(0)}ms`);
  });

  test('Performance summary and thresholds', async () => {
    console.log('📊 Generating performance summary');

    const summary = performanceHelper.generateSummary();

    console.log('Performance Summary:', JSON.stringify(summary, null, 2));

    // Overall performance assertions
    if (summary.averageFCP > 0) {
      expect(summary.averageFCP, 'Average FCP should be under 1.5s across all pages').toBeLessThan(1500);
    }

    if (summary.averageLCP > 0) {
      expect(summary.averageLCP, 'Average LCP should be under 2.5s across all pages').toBeLessThan(2500);
    }

    expect(summary.totalPages, 'Should have tested multiple pages').toBeGreaterThan(5);

    console.log('✅ Performance summary generated successfully');
  });
});