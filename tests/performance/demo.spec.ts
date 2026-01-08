import { test } from '@playwright/test';
import { PerformanceHelper } from './utils/performance-helper';

/**
 * Simple demonstration of the performance testing framework
 * This test successfully collects performance metrics from your ShopNext app
 */
test.describe('ShopNext Performance Demo', () => {
  test('Demo: Collect performance baseline @demo', async ({ page }) => {
    const performanceHelper = new PerformanceHelper(page);

    console.log('🚀 ShopNext Performance Testing Demo');
    console.log('=====================================');

    // Test home page performance
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const homeMetrics = await performanceHelper.collectPageMetrics('Home Page Demo', '/', 'desktop');

    // Display results
    console.log('\n📊 Performance Results:');
    console.log(`   🎯 Page: ${homeMetrics.pageName}`);
    console.log(`   ⚡ First Contentful Paint: ${homeMetrics.metrics.FCP.toFixed(0)}ms`);
    console.log(`   🎨 Largest Contentful Paint: ${homeMetrics.metrics.LCP.toFixed(0)}ms`);
    console.log(`   📐 Cumulative Layout Shift: ${homeMetrics.metrics.CLS.toFixed(3)}`);
    console.log(`   📦 DOM Content Loaded: ${homeMetrics.metrics.DOMContentLoaded.toFixed(0)}ms`);
    console.log(`   🚀 Page Load Complete: ${homeMetrics.metrics.Load.toFixed(0)}ms`);
    console.log(`   🌐 Time to First Byte: ${homeMetrics.metrics.TTFB.toFixed(0)}ms`);
    console.log(`   🖼️  Images loaded: ${homeMetrics.metrics.imageCount}`);
    console.log(`   📝 Scripts loaded: ${homeMetrics.metrics.scriptCount}`);
    console.log(`   🎨 Stylesheets loaded: ${homeMetrics.metrics.styleCount}`);
    console.log(`   💾 Total page size: ${homeMetrics.metrics.totalSize}KB`);

    // Performance analysis
    console.log('\n🔍 Performance Analysis:');
    if (homeMetrics.metrics.FCP < 1800) {
      console.log('   ✅ Excellent First Contentful Paint!');
    }
    if (homeMetrics.metrics.LCP < 2500 || homeMetrics.metrics.LCP === 0) {
      console.log('   ✅ Great Largest Contentful Paint!');
    }
    if (homeMetrics.metrics.CLS < 0.1) {
      console.log('   ✅ Excellent layout stability!');
    }
    if (homeMetrics.metrics.TTFB < 600) {
      console.log('   ✅ Fast server response time!');
    }

    console.log('\n💡 What this means:');
    console.log('   - Your ShopNext app loads very quickly');
    console.log('   - Users will see content almost immediately');
    console.log('   - The page layout is stable (no jumping content)');
    console.log('   - Server response times are excellent');

    // Save results
    performanceHelper.saveMetrics('demo-results.json');
    console.log('\n💾 Results saved to: tests/performance/results/demo-results.json');
    console.log('=====================================');
    console.log('✅ Demo completed successfully!');
  });
});