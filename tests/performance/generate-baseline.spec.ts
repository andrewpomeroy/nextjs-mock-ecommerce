import { test } from '@playwright/test';
import { PerformanceHelper } from './utils/performance-helper';
import { NavigationHelper } from './utils/navigation-helper';
import * as fs from 'fs';
import * as path from 'path';

/**
 * ShopNext Performance Baseline Generation
 *
 * This script generates a comprehensive performance baseline for the ShopNext e-commerce app.
 * It tests all page templates, user journeys, and responsive breakpoints to create
 * a complete performance profile.
 *
 * Usage:
 * - npm run test:baseline              # Generate full baseline
 * - npm run test:baseline -- --grep="quick"  # Generate quick baseline
 */

test.describe('ShopNext - Baseline Generation Suite', () => {
  let performanceHelper: PerformanceHelper;
  let navigationHelper: NavigationHelper;
  let baselineData: any = {};

  test.beforeAll(async () => {
    // Ensure results directory exists
    const resultsDir = 'tests/performance/results';
    if (!fs.existsSync(resultsDir)) {
      fs.mkdirSync(resultsDir, { recursive: true });
    }

    console.log('🚀 Starting ShopNext Performance Baseline Generation');
    console.log('⏰ Started at:', new Date().toISOString());
  });

  test.beforeEach(async ({ page }) => {
    performanceHelper = new PerformanceHelper(page);
    navigationHelper = new NavigationHelper(page, performanceHelper);
  });

  test.afterAll(async () => {
    // Generate comprehensive baseline report
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const reportPath = `tests/performance/results/baseline-report-${timestamp}.json`;

    const report = {
      metadata: {
        timestamp: new Date().toISOString(),
        application: 'ShopNext E-commerce',
        testSuite: 'Performance Baseline',
        environment: {
          nodeVersion: process.version,
          platform: process.platform,
          ci: !!process.env.CI,
        },
      },
      summary: performanceHelper.generateSummary(),
      recommendations: generateRecommendations(baselineData),
      thresholds: {
        recommended: {
          FCP: 1800,
          LCP: 2500,
          CLS: 0.1,
          LoadTime: 3000,
        },
        mobile: {
          FCP: 3000,
          LCP: 4000,
          CLS: 0.15,
          LoadTime: 5000,
        },
      },
      ...baselineData,
    };

    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    console.log('📊 Baseline Generation Complete!');
    console.log(`📁 Report saved to: ${reportPath}`);
    console.log('⏰ Completed at:', new Date().toISOString());

    // Print summary
    if (report.summary.totalPages > 0) {
      console.log('\n📈 Performance Summary:');
      console.log(`   Pages tested: ${report.summary.totalPages}`);
      console.log(`   Average FCP: ${report.summary.averageFCP.toFixed(0)}ms`);
      console.log(`   Average LCP: ${report.summary.averageLCP.toFixed(0)}ms`);
      console.log(`   Average CLS: ${report.summary.averageCLS.toFixed(3)}`);
      console.log(`   Total interactions: ${report.summary.totalInteractions}`);

      if (report.summary.slowestPages.length > 0) {
        console.log('\n🐌 Slowest Pages:');
        report.summary.slowestPages.forEach((page: any, index: number) => {
          console.log(`   ${index + 1}. ${page.name}: ${page.LCP.toFixed(0)}ms LCP`);
        });
      }
    }
  });

  test('Full performance baseline - All pages @baseline', async ({ page }) => {
    console.log('🔍 Generating full performance baseline');

    baselineData.fullBaseline = {
      timestamp: new Date().toISOString(),
      pages: [],
      userJourneys: [],
      responsiveBreakpoints: [],
    };

    // Test all individual pages
    console.log('📄 Testing all page templates...');
    const allRoutes = navigationHelper.getAllRoutes();

    for (const route of allRoutes) {
      console.log(`📊 Baseline testing: ${route.name}`);

      try {
        const metrics = await navigationHelper.navigateAndMeasure(route, 'desktop');
        baselineData.fullBaseline.pages.push({
          name: route.name,
          path: route.path,
          metrics: metrics.metrics,
          interactions: metrics.interactions,
          timestamp: metrics.timestamp,
        });

        console.log(`✅ ${route.name}: FCP=${metrics.metrics.FCP.toFixed(0)}ms, LCP=${metrics.metrics.LCP.toFixed(0)}ms, CLS=${metrics.metrics.CLS.toFixed(3)}`);
      } catch (error) {
        console.warn(`⚠️  Failed to test ${route.name}: ${error}`);
        baselineData.fullBaseline.pages.push({
          name: route.name,
          path: route.path,
          error: error.toString(),
          timestamp: new Date().toISOString(),
        });
      }

      // Brief pause between pages
      await page.waitForTimeout(1000);
    }

    // Test complete user journey
    console.log('👤 Testing complete user journey...');
    try {
      const journeyMetrics = await navigationHelper.performCompleteUserJourney('desktop');
      baselineData.fullBaseline.userJourneys.push({
        name: 'Complete Shopping Journey',
        steps: journeyMetrics.map(m => ({
          page: m.pageName,
          url: m.url,
          metrics: m.metrics,
          interactions: m.interactions,
        })),
        totalTime: journeyMetrics.reduce((sum, m) => sum + m.metrics.Load, 0),
      });

      console.log('✅ User journey baseline completed');
    } catch (error) {
      console.warn(`⚠️  User journey test failed: ${error}`);
    }

    // Test key responsive breakpoints
    console.log('📱 Testing responsive baselines...');
    const keyPages = ['Home Page', 'All Products', 'iPhone Product Detail'];
    const keyViewports = [
      { name: 'mobile', width: 375, height: 667 },
      { name: 'tablet', width: 768, height: 1024 },
      { name: 'desktop', width: 1920, height: 1080 },
    ];

    for (const pageName of keyPages) {
      const route = allRoutes.find(r => r.name === pageName);
      if (!route) continue;

      const responsiveData = {
        page: pageName,
        breakpoints: [],
      };

      for (const viewport of keyViewports) {
        try {
          await page.setViewportSize({ width: viewport.width, height: viewport.height });
          await page.waitForTimeout(300);

          const metrics = await navigationHelper.navigateAndMeasure(route, viewport.name);
          responsiveData.breakpoints.push({
            viewport: viewport.name,
            dimensions: `${viewport.width}x${viewport.height}`,
            metrics: metrics.metrics,
          });

          console.log(`✅ ${pageName} (${viewport.name}): LCP=${metrics.metrics.LCP.toFixed(0)}ms`);
        } catch (error) {
          console.warn(`⚠️  Responsive test failed for ${pageName} on ${viewport.name}: ${error}`);
        }
      }

      baselineData.fullBaseline.responsiveBreakpoints.push(responsiveData);
      await page.waitForTimeout(500);
    }

    // Save intermediate results
    performanceHelper.saveMetrics('full-baseline.json');
    console.log('✅ Full baseline generation completed');
  });

  test('Quick performance baseline @quick @baseline', async ({ page }) => {
    console.log('⚡ Generating quick performance baseline');

    baselineData.quickBaseline = {
      timestamp: new Date().toISOString(),
      keyPages: [],
      criticalJourney: null,
    };

    // Test only critical pages
    const criticalPages = [
      navigationHelper.getAllRoutes().find(r => r.name === 'Home Page')!,
      navigationHelper.getAllRoutes().find(r => r.name === 'All Products')!,
      navigationHelper.getAllRoutes().find(r => r.name === 'iPhone Product Detail')!,
      navigationHelper.getAllRoutes().find(r => r.name === 'Shopping Cart')!,
    ];

    for (const route of criticalPages) {
      console.log(`⚡ Quick baseline: ${route.name}`);

      try {
        const metrics = await navigationHelper.navigateAndMeasure(route, 'desktop');
        baselineData.quickBaseline.keyPages.push({
          name: route.name,
          path: route.path,
          metrics: {
            FCP: metrics.metrics.FCP,
            LCP: metrics.metrics.LCP,
            CLS: metrics.metrics.CLS,
            Load: metrics.metrics.Load,
          },
          timestamp: metrics.timestamp,
        });

        console.log(`✅ ${route.name}: FCP=${metrics.metrics.FCP.toFixed(0)}ms, LCP=${metrics.metrics.LCP.toFixed(0)}ms`);
      } catch (error) {
        console.warn(`⚠️  Quick test failed for ${route.name}: ${error}`);
      }

      try {
        await page.waitForTimeout(500);
      } catch (error) {
        console.log('Page timeout - continuing with next step');
      }
    }

    // Critical user journey (home → product → cart)
    console.log('🏃 Testing critical user journey...');
    try {
      await page.goto('/');
      const homeLoad = Date.now();

      await page.goto('/product/iphone-15-pro');
      const productLoad = Date.now();

      try {
        await page.locator('button:has-text("Add"), button:has-text("Cart")').first().click();
        await page.waitForTimeout(500);
      } catch (error) {
        console.log('Could not add to cart in quick test - button not found');
      }

      await page.goto('/cart');
      const cartLoad = Date.now();

      baselineData.quickBaseline.criticalJourney = {
        steps: ['home', 'product', 'cart'],
        totalTime: cartLoad - homeLoad,
        completed: true,
      };

      console.log(`✅ Critical journey: ${cartLoad - homeLoad}ms total`);
    } catch (error) {
      console.warn(`⚠️  Critical journey failed: ${error}`);
      baselineData.quickBaseline.criticalJourney = {
        error: error.toString(),
        completed: false,
      };
    }

    performanceHelper.saveMetrics('quick-baseline.json');
    console.log('✅ Quick baseline generation completed');
  });

  test('Mobile-first baseline @mobile @baseline', async ({ page }) => {
    console.log('📱 Generating mobile-first performance baseline');

    baselineData.mobileBaseline = {
      timestamp: new Date().toISOString(),
      devices: [],
    };

    const mobileDevices = [
      { name: 'iPhone SE', width: 375, height: 667 },
      { name: 'iPhone 12 Pro', width: 390, height: 844 },
      { name: 'Android Pixel', width: 412, height: 915 },
    ];

    const testPages = [
      navigationHelper.getAllRoutes().find(r => r.name === 'Home Page')!,
      navigationHelper.getAllRoutes().find(r => r.name === 'All Products')!,
    ];

    for (const device of mobileDevices) {
      console.log(`📱 Testing ${device.name} (${device.width}x${device.height})`);

      await page.setViewportSize({ width: device.width, height: device.height });

      const deviceData = {
        name: device.name,
        dimensions: `${device.width}x${device.height}`,
        pages: [],
        interactions: [],
      };

      for (const route of testPages) {
        try {
          const metrics = await navigationHelper.navigateAndMeasure(route, `mobile-${device.name}`);
          deviceData.pages.push({
            name: route.name,
            metrics: {
              FCP: metrics.metrics.FCP,
              LCP: metrics.metrics.LCP,
              CLS: metrics.metrics.CLS,
            },
          });

          console.log(`✅ ${route.name} on ${device.name}: LCP=${metrics.metrics.LCP.toFixed(0)}ms`);
        } catch (error) {
          console.warn(`⚠️  Mobile test failed: ${error}`);
        }
      }

      // Test mobile-specific interactions
      try {
        await page.goto('/');
        const menuToggle = page.locator('.hamburger, .menu-toggle, button[aria-label*="menu"]').first();
        if (await menuToggle.isVisible()) {
          const startTime = Date.now();
          await menuToggle.click();
          await page.waitForTimeout(200);
          await menuToggle.click();
          const endTime = Date.now();

          deviceData.interactions.push({
            type: 'menu-toggle',
            duration: endTime - startTime,
          });
        }
      } catch (error) {
        console.log('Mobile menu test skipped');
      }

      baselineData.mobileBaseline.devices.push(deviceData);
      await page.waitForTimeout(500);
    }

    performanceHelper.saveMetrics('mobile-baseline.json');
    console.log('✅ Mobile baseline generation completed');
  });
});

/**
 * Generate performance recommendations based on baseline data
 */
function generateRecommendations(data: any): string[] {
  const recommendations: string[] = [];

  // Analyze pages for performance issues
  if (data.fullBaseline?.pages) {
    const slowPages = data.fullBaseline.pages
      .filter((page: any) => page.metrics && page.metrics.LCP > 2500)
      .map((page: any) => page.name);

    if (slowPages.length > 0) {
      recommendations.push(`🐌 Optimize LCP for slow pages: ${slowPages.join(', ')}`);
    }

    const highCLSPages = data.fullBaseline.pages
      .filter((page: any) => page.metrics && page.metrics.CLS > 0.1)
      .map((page: any) => page.name);

    if (highCLSPages.length > 0) {
      recommendations.push(`📐 Reduce layout shift on: ${highCLSPages.join(', ')}`);
    }
  }

  // Mobile-specific recommendations
  if (data.mobileBaseline?.devices) {
    const avgMobileLCP = data.mobileBaseline.devices.reduce((sum: number, device: any) => {
      return sum + device.pages.reduce((pageSum: number, page: any) => pageSum + page.metrics.LCP, 0) / device.pages.length;
    }, 0) / data.mobileBaseline.devices.length;

    if (avgMobileLCP > 4000) {
      recommendations.push('📱 Mobile LCP is high - consider image optimization and lazy loading');
    }
  }

  // General recommendations
  recommendations.push('🖼️  Optimize images with next/image and proper sizing');
  recommendations.push('⚡ Consider implementing service worker for caching');
  recommendations.push('🎯 Monitor Core Web Vitals regularly');
  recommendations.push('📊 Set up continuous performance monitoring');

  return recommendations;
}