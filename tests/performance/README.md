# ShopNext Performance Testing Suite

A comprehensive Playwright-based performance testing framework for the ShopNext e-commerce application. This suite provides automated performance monitoring, baseline generation, and responsive design testing across all page templates.

## 🚀 Quick Start

### Prerequisites
- Node.js and npm installed
- ShopNext application running on `http://localhost:3000`

### Installation
```bash
# Install Playwright browsers (run once)
npm run perf:install
```

### Basic Usage
```bash
# Generate full performance baseline (recommended for first run)
npm run test:baseline

# Generate quick baseline (faster, covers critical pages only)
npm run test:baseline:quick

# Run all performance tests
npm run test:performance

# View test report
npm run perf:report
```

## 📊 Test Suites

### 1. Baseline Generation (`generate-baseline.spec.ts`)
Creates comprehensive performance baselines for monitoring and comparison.

**Available commands:**
```bash
npm run test:baseline          # Full baseline (all pages + responsive + journeys)
npm run test:baseline:quick    # Quick baseline (critical pages only)
npm run test:baseline:mobile   # Mobile-focused baseline
```

**What it tests:**
- All page templates (Home, Products, Categories, Product Details, Cart)
- Complete user journey (Home → Category → Product → Cart)
- Responsive breakpoints (Mobile, Tablet, Desktop)
- Performance metrics: FCP, LCP, CLS, Load Time, TTFB

**Output:**
- JSON reports in `tests/performance/results/`
- Performance recommendations
- HTML report with detailed metrics

### 2. Page Performance Tests (`page-performance.spec.ts`)
Individual page performance testing with specific thresholds.

```bash
npm run test:pages
```

**Coverage:**
- Home page performance
- All products page
- Category pages (Electronics, Clothing, Books, Home & Garden)
- Product detail pages (iPhone, MacBook)
- Shopping cart functionality

**Thresholds (desktop):**
- FCP: < 1800ms
- LCP: < 2500ms
- CLS: < 0.1
- Load Time: < 3000ms

### 3. User Journey Tests (`user-journey.spec.ts`)
Real user behavior simulation and journey performance.

```bash
npm run test:journey
```

**Journey scenarios:**
- Complete shopping journey (Home → Category → Product → Cart)
- Realistic browsing simulation with scrolling and interactions
- Mobile user journey with touch interactions
- Performance under load simulation

### 4. Responsive Performance Tests (`responsive-performance.spec.ts`)
Cross-device performance and layout testing.

```bash
npm run test:responsive
```

**Viewport coverage:**
- Mobile: 320px, 375px, 414px
- Tablet: 768px, 1024px
- Desktop: 1366px, 1920px, 2560px

**Tests:**
- Performance across all viewports
- Grid layout responsiveness
- Image gallery behavior
- Mobile navigation functionality

## 📈 Performance Metrics

### Core Web Vitals
- **FCP (First Contentful Paint)**: Time to first meaningful content
- **LCP (Largest Contentful Paint)**: Time to largest content element
- **CLS (Cumulative Layout Shift)**: Visual stability score

### Additional Metrics
- **TTFB (Time to First Byte)**: Server response time
- **DOMContentLoaded**: DOM parsing completion
- **Load Event**: Complete page load
- **Time to Interactive**: Page interaction readiness
- **Total Blocking Time**: Main thread blocking time

### Custom Metrics
- Image count and total size
- Script/CSS resource counts
- Interaction response times
- User journey completion times

## 🎯 Performance Thresholds

### Desktop Targets
```javascript
{
  FCP: 1800,     // < 1.8s
  LCP: 2500,     // < 2.5s
  CLS: 0.1,      // < 0.1
  LoadTime: 3000 // < 3s
}
```

### Mobile Targets
```javascript
{
  FCP: 3000,     // < 3s
  LCP: 4000,     // < 4s
  CLS: 0.15,     // < 0.15
  LoadTime: 5000 // < 5s
}
```

## 📁 Output Structure

```
tests/performance/results/
├── baseline-report-YYYY-MM-DD.json     # Full baseline report
├── page-performance-{timestamp}.json   # Individual page metrics
├── user-journey-{timestamp}.json       # Journey test results
├── responsive-performance-{timestamp}.json  # Responsive test data
└── playwright-report/                  # HTML reports
```

### Sample Baseline Report
```json
{
  "metadata": {
    "timestamp": "2024-01-07T10:30:00Z",
    "application": "ShopNext E-commerce",
    "testSuite": "Performance Baseline"
  },
  "summary": {
    "totalPages": 9,
    "averageFCP": 1250,
    "averageLCP": 2100,
    "averageCLS": 0.08,
    "slowestPages": [
      {"name": "Home Page", "LCP": 2800},
      {"name": "All Products", "LCP": 2400}
    ]
  },
  "recommendations": [
    "🐌 Optimize LCP for slow pages: Home Page",
    "🖼️  Optimize images with next/image and proper sizing",
    "⚡ Consider implementing service worker for caching"
  ],
  "thresholds": {
    "recommended": { "FCP": 1800, "LCP": 2500, "CLS": 0.1 },
    "mobile": { "FCP": 3000, "LCP": 4000, "CLS": 0.15 }
  }
}
```

## 🔧 Configuration

### Playwright Configuration (`playwright.config.ts`)
- Single worker for consistent performance measurement
- Custom launch arguments for performance optimization
- Automatic dev server startup
- JSON and HTML reporting

### Environment Variables
```bash
CI=true                    # Enables retries and CI optimizations
BASE_URL=http://localhost:3000  # Override default base URL
```

## 🛠️ Advanced Usage

### Debug Mode
```bash
npm run perf:debug
```
Opens Playwright inspector for debugging tests.

### Custom Test Runs
```bash
# Test specific pages only
npx playwright test tests/performance/page-performance.spec.ts --grep="Home page"

# Test on specific browser
npx playwright test tests/performance --project=chromium-performance

# Parallel execution (not recommended for performance tests)
npx playwright test tests/performance --workers=1
```

### Continuous Integration
Add to your CI pipeline:
```yaml
- name: Run Performance Baseline
  run: npm run test:baseline:quick

- name: Upload Performance Report
  uses: actions/upload-artifact@v3
  with:
    name: performance-report
    path: tests/performance/results/
```

## 📊 Interpreting Results

### Good Performance Indicators
- ✅ FCP under 1.8s (desktop) / 3s (mobile)
- ✅ LCP under 2.5s (desktop) / 4s (mobile)
- ✅ CLS under 0.1 (desktop) / 0.15 (mobile)
- ✅ Consistent performance across pages
- ✅ Smooth user journey completion

### Performance Red Flags
- 🚨 LCP over 4s on any device
- 🚨 CLS over 0.25 (poor user experience)
- 🚨 FCP over 3s on desktop
- 🚨 Large performance variance between runs
- 🚨 User journey failures

## 🎯 Best Practices

### Running Tests
1. **Consistent Environment**: Always test with same system resources
2. **Clean State**: Restart browser between major test suites
3. **Network Conditions**: Test on consistent network (local development)
4. **Regular Baselines**: Generate new baselines after major changes

### Performance Optimization
1. **Image Optimization**: Use Next.js Image component
2. **Code Splitting**: Implement dynamic imports
3. **Caching Strategy**: Add service worker for static assets
4. **Bundle Analysis**: Monitor JavaScript bundle sizes
5. **Database Queries**: Optimize backend API response times

### Monitoring Strategy
1. **Daily Baselines**: Run quick baseline daily
2. **Pre-deployment**: Full baseline before releases
3. **Post-deployment**: Validate production performance
4. **Trend Analysis**: Compare baselines over time

## 🚨 Troubleshooting

### Common Issues

**Test Timeouts**
```bash
# Increase timeout in playwright.config.ts
timeout: 120000  // 2 minutes
```

**Missing Elements**
- Check selector accuracy in `navigation-helper.ts`
- Verify elements exist on current app version
- Update selectors for new component structure

**Performance Variance**
- Close unnecessary applications
- Use consistent system resources
- Run tests multiple times and average results

**Dev Server Issues**
```bash
# Ensure dev server is running
npm run dev

# Or test against production build
npm run build && npm run start
```

### Getting Help
- Check test output logs for specific errors
- Use debug mode: `npm run perf:debug`
- Review HTML report: `npm run perf:report`
- Examine individual JSON result files

## 🔄 Updating the Test Suite

### Adding New Pages
1. Add route configuration to `navigation-helper.ts`
2. Update test files to include new pages
3. Regenerate baseline with `npm run test:baseline`

### Modifying Selectors
Update selectors in:
- `navigation-helper.ts` - Route configurations
- `performance-helper.ts` - Core element selectors
- Individual test files - Specific test selectors

### Adjusting Thresholds
Modify thresholds in:
- `performance-helper.ts` - Default thresholds
- Individual test files - Page-specific thresholds
- `generate-baseline.spec.ts` - Baseline thresholds

---

## 📞 Support

For questions about the performance testing suite:
1. Check this README for common scenarios
2. Review the generated HTML reports
3. Examine the JSON baseline files for detailed metrics
4. Use debug mode to inspect test execution

**Happy Performance Testing! 🚀**