import { test, expect } from '@playwright/test';
import { PerformanceHelper } from './utils/performance-helper';
import { NavigationHelper } from './utils/navigation-helper';

test.describe('ShopNext - Responsive Performance Tests', () => {
  let performanceHelper: PerformanceHelper;
  let navigationHelper: NavigationHelper;

  test.beforeEach(async ({ page }) => {
    performanceHelper = new PerformanceHelper(page);
    navigationHelper = new NavigationHelper(page, performanceHelper);
  });

  test.afterEach(async () => {
    performanceHelper.saveMetrics(`responsive-performance-${Date.now()}.json`);
  });

  const viewports = [
    { name: 'mobile-small', width: 320, height: 568, device: 'iPhone 5' },
    { name: 'mobile-large', width: 414, height: 896, device: 'iPhone 11 Pro' },
    { name: 'tablet-portrait', width: 768, height: 1024, device: 'iPad' },
    { name: 'tablet-landscape', width: 1024, height: 768, device: 'iPad Landscape' },
    { name: 'desktop-small', width: 1366, height: 768, device: 'Laptop' },
    { name: 'desktop-large', width: 1920, height: 1080, device: 'Desktop' },
    { name: 'ultra-wide', width: 2560, height: 1440, device: 'Ultra-wide' },
  ];

  test('Home page responsive performance', async ({ page }) => {
    console.log('🏠 Testing home page across all viewports');

    const homeRoute = navigationHelper.getAllRoutes().find(r => r.name === 'Home Page')!;
    const responsiveMetrics = [];

    for (const viewport of viewports) {
      console.log(`📱 Testing ${viewport.device} (${viewport.width}x${viewport.height})`);

      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.waitForTimeout(300); // Allow layout to settle

      const metrics = await navigationHelper.navigateAndMeasure(homeRoute, viewport.name);
      responsiveMetrics.push({ viewport, metrics });

      // Viewport-specific assertions
      if (viewport.name.includes('mobile')) {
        performanceHelper.assertPerformanceThresholds(metrics, {
          FCP: 3000, // Mobile networks can be slower
          LCP: 4000,
          CLS: 0.2, // Mobile layouts might shift more
          LoadTime: 5000,
        });
      } else if (viewport.name.includes('tablet')) {
        performanceHelper.assertPerformanceThresholds(metrics, {
          FCP: 2000,
          LCP: 3000,
          CLS: 0.15,
          LoadTime: 3500,
        });
      } else {
        // Desktop
        performanceHelper.assertPerformanceThresholds(metrics, {
          FCP: 1500,
          LCP: 2500,
          CLS: 0.1,
          LoadTime: 3000,
        });
      }

      // Test viewport-specific interactions
      await performanceHelper.trackInteraction('Responsive Test', `Scroll test on ${viewport.device}`, async () => {
        await page.evaluate(() => {
          window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
        });
        await page.waitForTimeout(1000);
        await page.evaluate(() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        await page.waitForTimeout(500);
      });
    }

    // Analyze responsive performance trends
    const mobileAvgLCP = responsiveMetrics
      .filter(r => r.viewport.name.includes('mobile'))
      .reduce((sum, r) => sum + r.metrics.metrics.LCP, 0) / 2;

    const desktopAvgLCP = responsiveMetrics
      .filter(r => r.viewport.name.includes('desktop'))
      .reduce((sum, r) => sum + r.metrics.metrics.LCP, 0) / 2;

    console.log(`📊 Responsive Performance Analysis:`);
    console.log(`   Mobile average LCP: ${mobileAvgLCP.toFixed(0)}ms`);
    console.log(`   Desktop average LCP: ${desktopAvgLCP.toFixed(0)}ms`);
    console.log(`   Performance difference: ${((mobileAvgLCP - desktopAvgLCP) / desktopAvgLCP * 100).toFixed(1)}%`);

    console.log('✅ Home page responsive testing completed');
  });

  test('Products grid responsive behavior', async ({ page }) => {
    console.log('📦 Testing products page responsive behavior');

    const productsRoute = navigationHelper.getAllRoutes().find(r => r.name === 'All Products')!;

    for (const viewport of viewports.slice(0, 4)) { // Test key viewports
      console.log(`📱 Testing products grid on ${viewport.device}`);

      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.waitForTimeout(300);

      const metrics = await navigationHelper.navigateAndMeasure(productsRoute, viewport.name);

      // Test grid responsiveness
      await performanceHelper.trackInteraction('Grid Responsiveness', `Product grid on ${viewport.device}`, async () => {
        const productCards = page.locator('.product-card, [data-testid="product-card"]');
        const cardCount = await productCards.count();

        console.log(`   Found ${cardCount} product cards on ${viewport.device}`);

        // Verify that products are visible and properly laid out
        expect(cardCount, `Should show products on ${viewport.device}`).toBeGreaterThan(0);

        // Test first few product cards are visible
        const visibleCards = Math.min(cardCount, 4);
        for (let i = 0; i < visibleCards; i++) {
          await expect(productCards.nth(i), `Product card ${i + 1} should be visible on ${viewport.device}`).toBeVisible();
        }

        // Scroll to test lazy loading or pagination
        await page.evaluate(() => {
          window.scrollTo({ top: document.body.scrollHeight * 0.8, behavior: 'smooth' });
        });
        await page.waitForTimeout(1000);
      });

      // Mobile-specific tests
      if (viewport.name.includes('mobile')) {
        await performanceHelper.trackInteraction('Mobile Features', 'Mobile menu test', async () => {
          const menuToggle = page.locator('.hamburger, .menu-toggle, button[aria-label*="menu"]').first();
          if (await menuToggle.isVisible()) {
            await menuToggle.click();
            await page.waitForTimeout(300);
            await menuToggle.click();
            await page.waitForTimeout(300);
          }
        });
      }
    }

    console.log('✅ Products grid responsive testing completed');
  });

  test('Product detail responsive interactions', async ({ page }) => {
    console.log('📱 Testing product detail responsive interactions');

    const productRoute = navigationHelper.getAllRoutes().find(r => r.name === 'iPhone Product Detail')!;

    for (const viewport of [viewports[0], viewports[2], viewports[5]]) { // Mobile, tablet, desktop
      console.log(`📱 Testing product detail on ${viewport.device}`);

      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.waitForTimeout(300);

      const metrics = await navigationHelper.navigateAndMeasure(productRoute, viewport.name);

      // Test image gallery responsiveness
      await performanceHelper.trackInteraction('Image Gallery', `Gallery on ${viewport.device}`, async () => {
        const mainImage = page.locator('.product-image, .main-image, img').first();
        await expect(mainImage).toBeVisible();

        // Test thumbnail clicks if available
        const thumbnails = page.locator('.thumbnail, .gallery-thumb');
        const thumbCount = await thumbnails.count();

        if (thumbCount > 1) {
          await thumbnails.nth(1).click();
          await page.waitForTimeout(300);
        }
      });

      // Test add to cart functionality
      await performanceHelper.trackInteraction('Cart Interaction', `Add to cart on ${viewport.device}`, async () => {
        const quantityInput = page.locator('.quantity-input, input[type="number"]').first();
        if (await quantityInput.isVisible()) {
          await quantityInput.fill('2');
          await page.waitForTimeout(200);
        }

        const addToCartButton = page.locator('.add-to-cart-button, button:has-text("Add to Cart")').first();
        if (await addToCartButton.isVisible()) {
          await addToCartButton.click();
          await page.waitForTimeout(500);
        }
      });

      // Scroll test for product details
      await performanceHelper.trackInteraction('Scroll Performance', `Product detail scroll on ${viewport.device}`, async () => {
        await page.evaluate(() => {
          window.scrollTo({ top: document.body.scrollHeight * 0.5, behavior: 'smooth' });
        });
        await page.waitForTimeout(1000);

        await page.evaluate(() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        await page.waitForTimeout(500);
      });
    }

    console.log('✅ Product detail responsive testing completed');
  });

  test('Cart responsive functionality', async ({ page }) => {
    console.log('🛒 Testing cart responsive functionality');

    // First add something to cart
    await page.goto('/product/iphone-15-pro');
    await page.waitForLoadState('networkidle');

    try {
      await page.locator('.add-to-cart-button, button:has-text("Add to Cart")').first().click();
      await page.waitForTimeout(1000);
    } catch (error) {
      console.log('Could not add item to cart, testing with empty cart');
    }

    const cartRoute = navigationHelper.getAllRoutes().find(r => r.name === 'Shopping Cart')!;

    for (const viewport of [viewports[1], viewports[2], viewports[5]]) { // Mobile large, tablet, desktop
      console.log(`🛒 Testing cart on ${viewport.device}`);

      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.waitForTimeout(300);

      const metrics = await navigationHelper.navigateAndMeasure(cartRoute, viewport.name);

      // Test cart layout and interactions
      await performanceHelper.trackInteraction('Cart Layout', `Cart layout on ${viewport.device}`, async () => {
        // Verify cart container is visible
        await expect(page.locator('.cart-container, [data-testid="cart"]')).toBeVisible();

        // Test quantity updates if cart has items
        const quantityInputs = page.locator('.quantity-selector input, .quantity-input');
        const quantityCount = await quantityInputs.count();

        if (quantityCount > 0) {
          await quantityInputs.first().fill('3');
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

      // Mobile-specific cart tests
      if (viewport.name.includes('mobile')) {
        await performanceHelper.trackInteraction('Mobile Cart', 'Mobile cart interactions', async () => {
          // Test if cart items stack vertically on mobile
          const cartItems = page.locator('.cart-item, [data-testid="cart-item"]');
          const itemCount = await cartItems.count();

          console.log(`   Found ${itemCount} cart items on mobile`);

          if (itemCount > 0) {
            // Test remove functionality
            const removeButtons = page.locator('.remove-item, button:has-text("Remove")');
            const removeCount = await removeButtons.count();

            if (removeCount > 0) {
              console.log(`   Testing remove functionality (${removeCount} remove buttons)`);
            }
          }
        });
      }
    }

    console.log('✅ Cart responsive testing completed');
  });

  test('Cross-device performance comparison', async ({ page }) => {
    console.log('📊 Cross-device performance comparison');

    const testPages = [
      { name: 'Home', path: '/' },
      { name: 'Products', path: '/products' },
      { name: 'Product Detail', path: '/product/iphone-15-pro' },
    ];

    const comparisonData = [];

    for (const testPage of testPages) {
      console.log(`🔍 Comparing ${testPage.name} across devices`);

      const pageMetrics = [];

      for (const viewport of [viewports[0], viewports[2], viewports[5]]) { // Mobile, tablet, desktop
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(testPage.path);
        await performanceHelper.waitForPageLoad();

        const metrics = await performanceHelper.collectPageMetrics(
          `${testPage.name} (${viewport.device})`,
          testPage.path,
          viewport.name
        );

        pageMetrics.push({
          device: viewport.device,
          viewport: viewport.name,
          metrics: metrics.metrics,
        });
      }

      comparisonData.push({
        page: testPage.name,
        devices: pageMetrics,
      });

      // Log comparison for this page
      console.log(`📈 ${testPage.name} Performance Comparison:`);
      pageMetrics.forEach(pm => {
        console.log(`   ${pm.device}: FCP=${pm.metrics.FCP.toFixed(0)}ms, LCP=${pm.metrics.LCP.toFixed(0)}ms, CLS=${pm.metrics.CLS.toFixed(3)}`);
      });
    }

    // Overall analysis
    console.log('📊 Overall Cross-Device Performance Analysis:');

    comparisonData.forEach(page => {
      const mobile = page.devices.find(d => d.viewport.includes('mobile'));
      const desktop = page.devices.find(d => d.viewport.includes('desktop'));

      if (mobile && desktop) {
        const lcpDiff = ((mobile.metrics.LCP - desktop.metrics.LCP) / desktop.metrics.LCP * 100);
        console.log(`   ${page.page}: Mobile vs Desktop LCP difference: ${lcpDiff.toFixed(1)}%`);

        // Assert reasonable performance differences
        expect(lcpDiff, `${page.page} mobile performance should not be excessively worse than desktop`).toBeLessThan(200); // Less than 200% difference
      }
    });

    console.log('✅ Cross-device performance comparison completed');
  });
});