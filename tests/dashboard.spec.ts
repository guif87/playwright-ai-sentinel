
import { test, expect } from '@playwright/test';

function createDashboardFixture() {
  const previousReport = {
    generatedAt: '2026-01-01T10:00:00.000Z',
    model: 'gemini-test-model',
    metrics: {
      totalProducts: 5,
      passedProducts: 5,
      failedProducts: 0,
      accuracy: 100,
      passRate: 100,
      fieldErrorRate: 0,
    },
    tokenUsage: {
      totalTokens: 100,
    },
  };

  const latestReport = {
    ...previousReport,
    generatedAt: '2026-01-02T10:00:00.000Z',
    qualityGate: {
      status: 'APPROVED' as const,
      passed: true,
      checks: {
        accuracy: true,
        passRate: true,
        fieldErrorRate: true,
      },
      failures: [],
    },
    tokenUsage: {
      totalTokens: 150,
    },
  };

  const history = [previousReport, latestReport];

  return {
    generatedAt: '2026-01-02T10:00:00.000Z',
    totalExecutions: history.length,
    history,
    comparison: null,
    environments: {
      local: {
        totalExecutions: history.length,
        history,
        latest: latestReport,
        comparison: null,
      },
      external: {
        totalExecutions: 0,
        history: [],
        latest: null,
        comparison: null,
      },
    },
  };
}

test.describe('AI Quality Sentinel Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/data.json*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(createDashboardFixture()),
      });
    });

    await page.goto('http://localhost:8000');
  });


  test('should load the dashboard', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'AI Quality Sentinel' })
    ).toBeVisible();

    await expect(page.locator('#accuracy')).toHaveText('100.00%');
  });

  test('should display the six history columns', async ({ page }) => {
    const headers = page
      .locator('table')
      .filter({ has: page.locator('#history') })
      .locator('thead th');

    await expect(headers).toHaveCount(6);
    await expect(headers.last()).toHaveText('Quality Gate');
  });

  test('should display Quality Gate statuses in history', async ({ page }) => {
    const history = page.locator('#history');

    await expect(history).toContainText('APPROVED');
    await expect(history).toContainText('N/A');

    await expect(
      history.locator('strong.green')
    ).toContainText('APPROVED');
  });

  test('should display REJECTED when Quality Gate fails', async ({ page }) => {
    await page.route('**/data.json*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          generatedAt: new Date().toISOString(),
          comparison: null,
          history: [
            {
              generatedAt: new Date().toISOString(),
              model: 'gemini-3.6-flash',
              metrics: {
                totalProducts: 1,
                passedProducts: 0,
                failedProducts: 1,
                accuracy: 80,
                passRate: 80,
                fieldErrorRate: 20,
              },
              qualityGate: {
                status: 'REJECTED',
                passed: false,
                checks: {
                  accuracy: false,
                  passRate: false,
                  fieldErrorRate: false,
                },
                failures: [
                  'Accuracy below minimum of 95%',
                  'Pass Rate below minimum of 95%',
                  'Field Error Rate above maximum of 5%',
                ],
              },
              tokenUsage: {
                totalTokens: 300,
              },
            },
          ],
        }),
      });
    });

    await page.reload();

    await expect(page.locator('#qualityGate')).toHaveText('REJECTED');
    await expect(page.locator('#qualityGate')).toHaveClass(/red/);

    await expect(page.locator('#gateAccuracy')).toHaveText('FAIL');
    await expect(page.locator('#gatePassRate')).toHaveText('FAIL');
    await expect(page.locator('#gateErrorRate')).toHaveText('FAIL');

    await expect(page.locator('#gateFailures')).toContainText(
      'Accuracy below minimum of 95%'
    );
  });

  test('should handle incomplete JSON without breaking the dashboard', async ({ page }) => {
    await page.route('**/data.json*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({}),
      });
    });

    await page.reload();

    await expect(
      page.getByRole('heading', { name: 'AI Quality Sentinel' })
    ).toBeVisible();

    await expect(page.locator('#accuracy')).toBeVisible();

    await expect(page.locator('#dashboardError')).toContainText('The data.json file does not contain a valid history.');
  });

  test('should handle HTTP 500 error when loading data.json', async ({ page }) => {
    await page.route('**/data.json*', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Internal Server Error',
        }),
      });
    });

    await page.reload();

    await expect(
      page.getByRole('heading', { name: 'AI Quality Sentinel' })
    ).toBeVisible();

    await expect(page.locator('#accuracy')).toBeVisible();

    await expect(page.locator('#dashboardError')).toContainText('HTTP error 500: unable to load data.json.');
  });
});
