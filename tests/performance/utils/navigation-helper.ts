import { Page } from '@playwright/test';
import { PerformanceHelper } from './performance-helper';

export interface RouteConfig {
  name: string;
  path: string;
  expectedSelectors: string[];
  interactiveElements: {
    selector: string;
    action: 'click' | 'scroll' | 'hover' | 'fill';
    value?: string;
    description: string;
  }[];
}

/**
 * Navigation helper that knows about all ShopNext app routes and their characteristics
 */
export class NavigationHelper {
  private page: Page;
  private performanceHelper: PerformanceHelper;

  constructor(page: Page, performanceHelper: PerformanceHelper) {
    this.page = page;
    this.performanceHelper = performanceHelper;
  }

  /**
   * Get all routes to test based on the ShopNext app structure
   */
  getAllRoutes(): RouteConfig[] {
    return [
      {
        name: 'Home Page',
        path: '/',
        expectedSelectors: [
          'h1', // "Welcome to ShopNext" header
          'section', // Hero and other sections
          'a[href*="/category/"]', // Category links
          'a[href="/products"]', // Shop Now and View All Products buttons
        ],
        interactiveElements: [
          {
            selector: 'a[href*="/category/"]',
            action: 'hover',
            description: 'Hover over category cards',
          },
          {
            selector: 'a[href="/products"]:has-text("Shop Now")',
            action: 'click',
            description: 'Click main CTA button',
          },
          {
            selector: 'div.grid div', // Product cards in grid
            action: 'hover',
            description: 'Hover over product cards',
          },
        ],
      },
      {
        name: 'All Products',
        path: '/products',
        expectedSelectors: [
          'h1, h2', // Page title
          'div.grid', // Products grid
          'a[href*="/product/"]', // Product links
          'main, section', // Main content area
        ],
        interactiveElements: [
          {
            selector: 'select, button:has-text("Sort")',
            action: 'click',
            description: 'Open sort dropdown',
          },
          {
            selector: 'button:has-text("Category"), button:has-text("Filter")',
            action: 'click',
            description: 'Click category filter',
          },
          {
            selector: 'a[href*="/product/"]:first-child',
            action: 'click',
            description: 'Click first product',
          },
        ],
      },
      {
        name: 'Electronics Category',
        path: '/category/electronics',
        expectedSelectors: [
          '.category-header, h1',
          '.products-grid',
          '.product-card',
          '.breadcrumb, nav[aria-label="breadcrumb"]',
        ],
        interactiveElements: [
          {
            selector: '.product-card:nth-child(2)',
            action: 'hover',
            description: 'Hover over second product',
          },
          {
            selector: '.add-to-cart-button, button:has-text("Add to Cart")',
            action: 'click',
            description: 'Add product to cart',
          },
        ],
      },
      {
        name: 'Clothing Category',
        path: '/category/clothing',
        expectedSelectors: [
          '.category-header, h1',
          '.products-grid',
          '.product-card',
        ],
        interactiveElements: [
          {
            selector: '.product-card:last-child',
            action: 'scroll',
            description: 'Scroll to last product',
          },
        ],
      },
      {
        name: 'Books Category',
        path: '/category/books',
        expectedSelectors: [
          '.category-header, h1',
          '.products-grid',
          '.product-card',
        ],
        interactiveElements: [
          {
            selector: '.product-card',
            action: 'click',
            description: 'Click on book product',
          },
        ],
      },
      {
        name: 'Home & Garden Category',
        path: '/category/home-garden',
        expectedSelectors: [
          '.category-header, h1',
          '.products-grid',
          '.product-card',
        ],
        interactiveElements: [
          {
            selector: '.product-card:first-child .add-to-cart-button',
            action: 'click',
            description: 'Quick add to cart',
          },
        ],
      },
      {
        name: 'iPhone Product Detail',
        path: '/product/iphone-15-pro',
        expectedSelectors: [
          'h1, h2', // Product title
          'img', // Product image
          'p, div', // Product description/info
          'button', // Add to cart and other buttons
        ],
        interactiveElements: [
          {
            selector: 'img:nth-child(2), button:has-text("image")',
            action: 'click',
            description: 'Click second image or thumbnail',
          },
          {
            selector: 'input[type="number"], select',
            action: 'fill',
            value: '2',
            description: 'Change quantity to 2',
          },
          {
            selector: 'button:has-text("Add"), button:has-text("Cart")',
            action: 'click',
            description: 'Add to cart',
          },
        ],
      },
      {
        name: 'MacBook Product Detail',
        path: '/product/macbook-air-m3',
        expectedSelectors: [
          '.product-detail',
          '.product-images',
          '.specifications-table, .product-specs',
          '.features-list',
        ],
        interactiveElements: [
          {
            selector: '.add-to-cart-button',
            action: 'click',
            description: 'Add MacBook to cart',
          },
        ],
      },
      {
        name: 'Shopping Cart',
        path: '/cart',
        expectedSelectors: [
          'h1, h2', // Cart title
          'main, section, div', // Main content area
          'p', // Cart content or empty message
          'button', // Action buttons
        ],
        interactiveElements: [
          {
            selector: 'input[type="number"], select',
            action: 'fill',
            value: '3',
            description: 'Update item quantity',
          },
          {
            selector: 'button:has-text("Remove"), button:has-text("Delete")',
            action: 'click',
            description: 'Remove item from cart',
          },
          {
            selector: 'button:has-text("Clear"), button:has-text("Empty")',
            action: 'click',
            description: 'Clear all cart items',
          },
        ],
      },
    ];
  }

  /**
   * Navigate to a page and collect performance metrics
   */
  async navigateAndMeasure(route: RouteConfig, device: string = 'desktop') {
    console.log(`🚀 Navigating to ${route.name} (${route.path})`);

    // Navigate to the page
    await this.page.goto(route.path);

    // Wait for expected elements to load
    await this.performanceHelper.waitForPageLoad(route.expectedSelectors);

    // Collect performance metrics
    const metrics = await this.performanceHelper.collectPageMetrics(
      route.name,
      route.path,
      device
    );

    // Perform interactions to test responsiveness
    await this.performInteractions(route.interactiveElements);

    return metrics;
  }

  /**
   * Perform all interactive elements for a route
   */
  private async performInteractions(interactiveElements: RouteConfig['interactiveElements']) {
    for (const interaction of interactiveElements) {
      try {
        await this.performanceHelper.trackInteraction(
          interaction.action,
          interaction.description,
          async () => {
            const element = this.page.locator(interaction.selector).first();

            switch (interaction.action) {
              case 'click':
                await element.click();
                await this.page.waitForTimeout(500); // Wait for any navigation or state change
                break;

              case 'hover':
                await element.hover();
                await this.page.waitForTimeout(300);
                break;

              case 'scroll':
                await element.scrollIntoViewIfNeeded();
                await this.page.waitForTimeout(200);
                break;

              case 'fill':
                if (interaction.value) {
                  await element.fill(interaction.value);
                  await this.page.waitForTimeout(200);
                }
                break;
            }
          }
        );
      } catch (error) {
        console.warn(`⚠️  Could not perform ${interaction.action} on ${interaction.selector}: ${error}`);
      }
    }
  }

  /**
   * Navigate through a complete user journey (home -> category -> product -> cart)
   */
  async performCompleteUserJourney(device: string = 'desktop') {
    console.log('🎯 Starting complete user journey');

    const journeySteps = [
      this.getAllRoutes().find(r => r.name === 'Home Page')!,
      this.getAllRoutes().find(r => r.name === 'Electronics Category')!,
      this.getAllRoutes().find(r => r.name === 'iPhone Product Detail')!,
      this.getAllRoutes().find(r => r.name === 'Shopping Cart')!,
    ];

    const journeyMetrics = [];

    for (const step of journeySteps) {
      const metrics = await this.navigateAndMeasure(step, device);
      journeyMetrics.push(metrics);

      // Brief pause between steps to simulate real user behavior
      await this.page.waitForTimeout(1000);
    }

    console.log('✅ Complete user journey finished');
    return journeyMetrics;
  }

  /**
   * Test responsive design across different viewports
   */
  async testResponsiveDesign(route: RouteConfig) {
    const viewports = [
      { name: 'mobile', width: 375, height: 667 },
      { name: 'tablet', width: 768, height: 1024 },
      { name: 'desktop', width: 1920, height: 1080 },
    ];

    const responsiveMetrics = [];

    for (const viewport of viewports) {
      console.log(`📱 Testing ${route.name} on ${viewport.name} (${viewport.width}x${viewport.height})`);

      await this.page.setViewportSize({ width: viewport.width, height: viewport.height });
      await this.page.waitForTimeout(500); // Allow layout to settle

      const metrics = await this.navigateAndMeasure(route, viewport.name);
      responsiveMetrics.push(metrics);
    }

    return responsiveMetrics;
  }

  /**
   * Simulate realistic user behavior with pauses and scrolling
   */
  async simulateRealisticBrowsing() {
    console.log('👤 Simulating realistic user browsing behavior');

    // Start at home page
    await this.page.goto('/');
    await this.performanceHelper.waitForPageLoad();

    // Scroll down to see content
    await this.page.evaluate(() => {
      window.scrollTo({ top: window.innerHeight * 0.8, behavior: 'smooth' });
    });
    await this.page.waitForTimeout(2000);

    // Browse categories
    const categories = ['electronics', 'clothing', 'books'];
    for (const category of categories) {
      await this.page.goto(`/category/${category}`);
      await this.performanceHelper.waitForPageLoad();

      // Scroll through products
      await this.page.evaluate(() => {
        window.scrollTo({ top: document.body.scrollHeight * 0.6, behavior: 'smooth' });
      });
      await this.page.waitForTimeout(1500);

      // Click on a random product
      const productCards = await this.page.locator('.product-card, [data-testid="product-card"]').count();
      if (productCards > 0) {
        const randomIndex = Math.floor(Math.random() * Math.min(productCards, 3));
        await this.page.locator('.product-card, [data-testid="product-card"]').nth(randomIndex).click();
        await this.performanceHelper.waitForPageLoad();

        // View product details
        await this.page.waitForTimeout(2000);

        // Try to add to cart
        try {
          await this.page.locator('.add-to-cart-button, button:has-text("Add to Cart")').first().click();
          await this.page.waitForTimeout(1000);
        } catch (error) {
          console.log('Add to cart not available or different selector');
        }
      }
    }

    // Visit cart
    await this.page.goto('/cart');
    await this.performanceHelper.waitForPageLoad();
    await this.page.waitForTimeout(2000);

    console.log('✅ Realistic browsing simulation complete');
  }
}