import { Page, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

export interface PerformanceMetrics {
  pageName: string;
  url: string;
  timestamp: string;
  device: string;
  metrics: {
    // Core Web Vitals
    FCP: number; // First Contentful Paint
    LCP: number; // Largest Contentful Paint
    CLS: number; // Cumulative Layout Shift
    FID?: number; // First Input Delay (if interaction occurred)

    // Additional metrics
    DOMContentLoaded: number;
    Load: number;
    TTFB: number; // Time to First Byte

    // Custom metrics
    timeToInteractive: number;
    totalBlockingTime: number;
    speedIndex: number;

    // Page-specific metrics
    imageCount: number;
    scriptCount: number;
    styleCount: number;
    totalSize: number;
  };
  interactions: {
    action: string;
    element: string;
    duration: number;
    timestamp: string;
  }[];
}

export class PerformanceHelper {
  private page: Page;
  private metrics: PerformanceMetrics[] = [];

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Collect comprehensive performance metrics for a page
   */
  async collectPageMetrics(pageName: string, url: string, device: string): Promise<PerformanceMetrics> {
    console.log(`🎯 Collecting metrics for ${pageName} on ${device}`);

    // Wait for page to be fully loaded
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(2000); // Additional buffer for dynamic content

    const performanceData = await this.page.evaluate(() => {
      return new Promise((resolve) => {
        // Collect performance timing data
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        const paint = performance.getEntriesByType('paint');

        const fcpEntry = paint.find(entry => entry.name === 'first-contentful-paint');
        const lcpEntries = performance.getEntriesByType('largest-contentful-paint') as PerformanceLargePaintTiming[];
        const clsEntries = performance.getEntriesByType('layout-shift') as LayoutShift[];

        // Calculate CLS
        let clsValue = 0;
        let sessionValue = 0;
        let sessionEntries: LayoutShift[] = [];

        clsEntries.forEach((entry) => {
          if (!entry.hadRecentInput) {
            const firstSessionEntry = sessionEntries[0];
            const lastSessionEntry = sessionEntries[sessionEntries.length - 1];

            if (sessionValue &&
                entry.startTime - lastSessionEntry.startTime < 1000 &&
                entry.startTime - firstSessionEntry.startTime < 5000) {
              sessionValue += entry.value;
              sessionEntries.push(entry);
            } else {
              sessionValue = entry.value;
              sessionEntries = [entry];
            }

            clsValue = Math.max(clsValue, sessionValue);
          }
        });

        // Resource counts and sizes
        const resources = performance.getEntriesByType('resource');
        const images = resources.filter(r => r.initiatorType === 'img');
        const scripts = resources.filter(r => r.initiatorType === 'script');
        const stylesheets = resources.filter(r => r.initiatorType === 'css' || r.initiatorType === 'link');

        const totalSize = resources.reduce((sum, resource) => {
          return sum + (resource.transferSize || 0);
        }, 0);

        resolve({
          FCP: fcpEntry ? fcpEntry.startTime : 0,
          LCP: lcpEntries.length > 0 ? lcpEntries[lcpEntries.length - 1].startTime : 0,
          CLS: clsValue,
          DOMContentLoaded: navigation.domContentLoadedEventEnd - navigation.fetchStart,
          Load: navigation.loadEventEnd - navigation.fetchStart,
          TTFB: navigation.responseStart - navigation.fetchStart,
          imageCount: images.length,
          scriptCount: scripts.length,
          styleCount: stylesheets.length,
          totalSize: Math.round(totalSize / 1024), // Convert to KB
        });
      });
    });

    // Collect additional Lighthouse-style metrics
    const additionalMetrics = await this.page.evaluate(() => {
      // Simplified TTI calculation
      let timeToInteractive = 0;
      let totalBlockingTime = 0;
      let speedIndex = 0;

      // Get long tasks
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        for (const entry of entries) {
          if (entry.duration > 50) {
            totalBlockingTime += entry.duration - 50;
          }
        }
      });

      try {
        observer.observe({ entryTypes: ['longtask'] });
        // Estimate TTI as when the page becomes stable
        timeToInteractive = performance.now();
        speedIndex = timeToInteractive; // Simplified
      } catch (e) {
        // Fallback values
        timeToInteractive = performance.now();
        speedIndex = timeToInteractive;
      }

      return {
        timeToInteractive,
        totalBlockingTime,
        speedIndex,
      };
    });

    const metrics: PerformanceMetrics = {
      pageName,
      url,
      timestamp: new Date().toISOString(),
      device,
      metrics: {
        ...performanceData,
        ...additionalMetrics,
      },
      interactions: [],
    };

    this.metrics.push(metrics);
    console.log(`✅ Metrics collected for ${pageName}: FCP=${metrics.metrics.FCP.toFixed(0)}ms, LCP=${metrics.metrics.LCP.toFixed(0)}ms, CLS=${metrics.metrics.CLS.toFixed(3)}`);

    return metrics;
  }

  /**
   * Track interaction performance (click, scroll, etc.)
   */
  async trackInteraction(action: string, element: string, interactionFn: () => Promise<void>): Promise<void> {
    const startTime = Date.now();
    console.log(`🔄 Starting interaction: ${action} on ${element}`);

    await interactionFn();

    const duration = Date.now() - startTime;

    if (this.metrics.length > 0) {
      this.metrics[this.metrics.length - 1].interactions.push({
        action,
        element,
        duration,
        timestamp: new Date().toISOString(),
      });
    }

    console.log(`✅ Interaction completed: ${action} took ${duration}ms`);
  }

  /**
   * Wait for page to be fully loaded with custom conditions
   */
  async waitForPageLoad(customSelectors: string[] = []): Promise<void> {
    // Wait for network to be idle
    await this.page.waitForLoadState('networkidle');

    // Wait for custom selectors to be visible
    for (const selector of customSelectors) {
      try {
        await this.page.waitForSelector(selector, { state: 'visible', timeout: 10000 });
      } catch (error) {
        console.warn(`⚠️  Selector ${selector} not found within timeout`);
      }
    }

    // Wait for any animations to settle
    await this.page.waitForTimeout(1000);
  }

  /**
   * Save metrics to JSON file
   */
  saveMetrics(filename: string = 'performance-baseline.json'): void {
    const filePath = path.join('tests/performance/results', filename);

    // Ensure directory exists
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const existingData = fs.existsSync(filePath)
      ? JSON.parse(fs.readFileSync(filePath, 'utf8'))
      : { runs: [] };

    const runData = {
      timestamp: new Date().toISOString(),
      metrics: this.metrics,
      summary: this.generateSummary(),
    };

    existingData.runs.push(runData);

    fs.writeFileSync(filePath, JSON.stringify(existingData, null, 2));
    console.log(`💾 Metrics saved to ${filePath}`);
  }

  /**
   * Generate performance summary
   */
  generateSummary() {
    if (this.metrics.length === 0) return {};

    const summary = {
      totalPages: this.metrics.length,
      averageFCP: this.calculateAverage('FCP'),
      averageLCP: this.calculateAverage('LCP'),
      averageCLS: this.calculateAverage('CLS'),
      averageLoadTime: this.calculateAverage('Load'),
      totalInteractions: this.metrics.reduce((sum, m) => sum + m.interactions.length, 0),
      slowestPages: this.metrics
        .sort((a, b) => b.metrics.LCP - a.metrics.LCP)
        .slice(0, 3)
        .map(m => ({ name: m.pageName, LCP: m.metrics.LCP })),
    };

    return summary;
  }

  private calculateAverage(metric: keyof PerformanceMetrics['metrics']): number {
    const values = this.metrics.map(m => m.metrics[metric] as number).filter(v => v > 0);
    return values.length > 0 ? values.reduce((sum, v) => sum + v, 0) / values.length : 0;
  }

  /**
   * Assert performance thresholds
   */
  assertPerformanceThresholds(metrics: PerformanceMetrics, thresholds: {
    FCP?: number;
    LCP?: number;
    CLS?: number;
    LoadTime?: number;
  } = {}): void {
    const defaultThresholds = {
      FCP: 1800, // 1.8s
      LCP: 2500, // 2.5s
      CLS: 0.1,  // 0.1
      LoadTime: 3000, // 3s
      ...thresholds,
    };

    if (metrics.metrics.FCP > 0) {
      expect(metrics.metrics.FCP, `FCP should be under ${defaultThresholds.FCP}ms`).toBeLessThan(defaultThresholds.FCP);
    }

    if (metrics.metrics.LCP > 0) {
      expect(metrics.metrics.LCP, `LCP should be under ${defaultThresholds.LCP}ms`).toBeLessThan(defaultThresholds.LCP);
    }

    expect(metrics.metrics.CLS, `CLS should be under ${defaultThresholds.CLS}`).toBeLessThan(defaultThresholds.CLS);

    if (metrics.metrics.Load > 0) {
      expect(metrics.metrics.Load, `Load time should be under ${defaultThresholds.LoadTime}ms`).toBeLessThan(defaultThresholds.LoadTime);
    }
  }
}