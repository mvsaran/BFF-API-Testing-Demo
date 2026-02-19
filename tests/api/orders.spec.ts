import { test, expect } from '@playwright/test';
import { ApiClient } from '../../src/helpers/apiClient';
import { buildOrder, buildCompletedOrder, buildCancelledOrder } from '../../src/factories/orderFactory';
import { Order } from '../../src/types';

/**
 * Orders CRUD API Tests
 * ─────────────────────────────────────────────────────────────────
 * Tests relational data (orders linked to users & products).
 */

test.describe('🛒 Orders API — CRUD Operations', () => {
    let api: ApiClient;

    // Seed user/product IDs that exist in db.json
    const SEED_USER_ID = 2;
    const SEED_PRODUCT_ID = 1;

    test.beforeEach(({ request }) => {
        api = new ApiClient(request);
    });

    // ─── READ (Collection) ─────────────────────────────────────────

    test('GET /orders → returns list with correct order schema', async ({ request }) => {
        const res = await api.get('/orders');

        expect(res.status()).toBe(200);
        const orders: Order[] = await res.json();
        expect(Array.isArray(orders)).toBe(true);
        expect(orders.length).toBeGreaterThan(0);

        const o = orders[0];
        expect(o).toHaveProperty('id');
        expect(o).toHaveProperty('userId');
        expect(o).toHaveProperty('productId');
        expect(o).toHaveProperty('quantity');
        expect(o).toHaveProperty('status');
        expect(o).toHaveProperty('total');
    });

    test('GET /orders → all statuses are valid enum values', async () => {
        const orders = await api.getOrders();
        const validStatuses = ['pending', 'shipped', 'completed', 'cancelled'];

        orders.forEach((o) => {
            expect(validStatuses).toContain(o.status);
        });
    });

    test('GET /orders → all quantities are positive integers', async () => {
        const orders = await api.getOrders();
        orders.forEach((o) => {
            expect(o.quantity).toBeGreaterThan(0);
            expect(Number.isInteger(o.quantity)).toBe(true);
        });
    });

    test('GET /orders → all totals are positive numbers', async () => {
        const orders = await api.getOrders();
        orders.forEach((o) => {
            expect(o.total).toBeGreaterThan(0);
        });
    });

    test('GET /orders?userId=2 → filters orders by user', async () => {
        const orders = await api.getOrders({ userId: 2 });

        expect(orders.length).toBeGreaterThan(0);
        orders.forEach((o) => expect(o.userId).toBe(2));
    });

    test('GET /orders?status=pending → filters by status', async () => {
        const pending = await api.getOrders({ status: 'pending' });

        expect(pending.length).toBeGreaterThan(0);
        pending.forEach((o) => expect(o.status).toBe('pending'));
    });

    test('GET /orders?status=completed → filters completed orders', async () => {
        const completed = await api.getOrders({ status: 'completed' });

        expect(completed.length).toBeGreaterThan(0);
        completed.forEach((o) => expect(o.status).toBe('completed'));
    });

    test('GET /orders?_sort=total&_order=desc → sorts by total descending', async () => {
        const orders = await api.getOrders({ _sort: 'total', _order: 'desc' });

        for (let i = 0; i < orders.length - 1; i++) {
            expect(orders[i].total).toBeGreaterThanOrEqual(orders[i + 1].total);
        }
    });

    // ─── READ (Single) ────────────────────────────────────────────

    test('GET /orders/1 → returns single order by ID', async () => {
        const order = await api.getOrder(1);

        expect(order.id).toBe(1);
        expect(order.userId).toBeDefined();
        expect(order.productId).toBeDefined();
    });

    test('GET /orders/9999 → returns 404 for missing order', async ({ request }) => {
        const res = await api.get('/orders/9999');
        expect(res.status()).toBe(404);
    });

    // ─── CREATE ──────────────────────────────────────────────────

    test('POST /orders → creates a new pending order', async () => {
        const payload = buildOrder(SEED_USER_ID, SEED_PRODUCT_ID, { quantity: 2 });
        const created = await api.createOrder(payload);

        expect(created.id).toBeDefined();
        expect(created.userId).toBe(SEED_USER_ID);
        expect(created.productId).toBe(SEED_PRODUCT_ID);
        expect(created.status).toBe('pending');
        expect(created.quantity).toBe(2);
    });

    test('POST /orders → creates a completed order', async () => {
        const payload = buildCompletedOrder(SEED_USER_ID, SEED_PRODUCT_ID);
        const created = await api.createOrder(payload);

        expect(created.status).toBe('completed');
    });

    test('POST /orders → total is stored correctly', async () => {
        const payload = buildOrder(SEED_USER_ID, SEED_PRODUCT_ID, { quantity: 3, total: 299.97 });
        const created = await api.createOrder(payload);

        expect(created.total).toBe(299.97);
        expect(created.quantity).toBe(3);
    });

    // ─── UPDATE (Full Replace) ────────────────────────────────────

    test('PUT /orders/2 → fully replaces order', async () => {
        const replacement = buildOrder(SEED_USER_ID, SEED_PRODUCT_ID, {
            status: 'shipped',
            quantity: 5,
            total: 499.95,
        });

        const updated = await api.updateOrder(2, { ...replacement, id: 2 });

        expect(updated.id).toBe(2);
        expect(updated.status).toBe('shipped');
        expect(updated.quantity).toBe(5);
    });

    // ─── UPDATE (Partial) ────────────────────────────────────────

    test('PATCH /orders/1 → updates status to shipped', async () => {
        const updated = await api.patchOrder(1, { status: 'shipped' });

        expect(updated.id).toBe(1);
        expect(updated.status).toBe('shipped');
        // Verify other fields remain
        expect(updated.userId).toBeDefined();
        expect(updated.productId).toBeDefined();
    });

    test('PATCH /orders/1 → updates status to completed', async () => {
        const updated = await api.patchOrder(1, { status: 'completed' });
        expect(updated.status).toBe('completed');
    });

    test('PATCH /orders/2 → cancels an order', async () => {
        const updated = await api.patchOrder(2, { status: 'cancelled' });
        expect(updated.status).toBe('cancelled');
    });

    test('PATCH /orders/3 → updates shipping address', async () => {
        const updated = await api.patchOrder(3, { shippingAddress: '999 New Street, Austin, TX' });
        expect(updated.shippingAddress).toBe('999 New Street, Austin, TX');
    });

    // ─── DELETE ──────────────────────────────────────────────────

    test('DELETE /orders/:id → deletes order and verifies 404', async ({ request }) => {
        const newOrder = await api.createOrder(buildOrder(SEED_USER_ID, SEED_PRODUCT_ID));
        const deleteId = newOrder.id!;

        await api.deleteOrder(deleteId);

        const res = await api.get(`/orders/${deleteId}`);
        expect(res.status()).toBe(404);
    });
});
