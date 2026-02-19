import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: './tests',
    fullyParallel: false, // Sequential to avoid race conditions on mock server state
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: 1,
    timeout: 30000,

    reporter: [
        ['list'],
        ['html', { outputFolder: 'playwright-report', open: 'never' }],
        ['json', { outputFile: 'playwright-report/results.json' }]
    ],

    use: {
        baseURL: process.env.MOCK_BASE_URL || 'http://localhost:3001',
        extraHTTPHeaders: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
        },
        trace: 'on-first-retry',
    },

    globalSetup: require.resolve('./global-setup'),
    globalTeardown: require.resolve('./global-teardown'),

    projects: [
        {
            name: 'BFF API Tests - Users',
            testMatch: 'tests/api/users.spec.ts',
        },
        {
            name: 'BFF API Tests - Products',
            testMatch: 'tests/api/products.spec.ts',
        },
        {
            name: 'BFF API Tests - Orders',
            testMatch: 'tests/api/orders.spec.ts',
        },
        {
            name: 'BFF Integration Scenarios',
            testMatch: 'tests/bff/bff-scenarios.spec.ts',
        },
    ],
});
