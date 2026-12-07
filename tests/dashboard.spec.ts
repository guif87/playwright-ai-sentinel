
import { test, expect } from '@playwright/test';

test.describe('Dashboard AI Quality Sentinel', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:8000');
  });

  test('deve carregar o dashboard', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'AI Quality Sentinel' })
    ).toBeVisible();

    await expect(page.locator('#accuracy')).toHaveText('100.00%');
  });

  test('deve apresentar as seis colunas do histórico', async ({ page }) => {
    const headers = page.locator('table thead th');

    await expect(headers).toHaveCount(6);
    await expect(headers.last()).toHaveText('Quality Gate');
  });

  test('deve apresentar os status do Quality Gate no histórico', async ({ page }) => {
    const history = page.locator('#history');

    await expect(history).toContainText('APPROVED');
    await expect(history).toContainText('N/D');

    await expect(
      history.locator('strong.green')
    ).toContainText('APPROVED');
  });

  test('deve exibir REJECTED quando o Quality Gate falhar', async ({ page }) => {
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
                  'Accuracy abaixo do mínimo de 95%',
                  'Pass Rate abaixo do mínimo de 95%',
                  'Field Error Rate acima do máximo de 5%',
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
      'Accuracy abaixo do mínimo de 95%'
    );
  });

  test('deve tratar um JSON incompleto sem interromper o dashboard', async ({ page }) => {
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

    await expect(page.locator('#dashboardError')).toContainText('O arquivo data.json não contém um histórico válido.');
  });

  test('deve tratar erro HTTP 500 ao carregar data.json', async ({ page }) => {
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

    await expect(page.locator('#dashboardError')).toContainText('Erro HTTP 500: não foi possível carregar data.json.');
  });
});
