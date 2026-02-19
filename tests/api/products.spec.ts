import { test, expect } from '@playwright/test';
import { ApiClient } from '../../src/helpers/apiClient';
import { buildProduct, buildActiveProduct, buildOutOfStockProduct } from '../../src/factories/productFactory';
import { Product } from '../../src/types';

/**
 * Products CRUD API Tests
 * ─────────────────────────────────────────────────────────────────
 * Includes filtering by category, pagination, active/inactive states.
 */

test.describe('📦 Products API — CRUD Operations', () => {
    let api: ApiClient;

    test.beforeEach(({ request }) => {
        api = new ApiClient(request);
    });

    // ─── READ (Collection) ─────────────────────────────────────────

    test('GET /products → returns list with correct product schema', async ({ request }) => {
        const res = await api.get('/products');

        expect(res.status()).toBe(200);
        const products: Product[] = await res.json();
        expect(Array.isArray(products)).toBe(true);
        expect(products.length).toBeGreaterThan(0);

        const p = products[0];
        expect(p).toHaveProperty('id');
        expect(p).toHaveProperty('name');
        expect(p).toHaveProperty('category');
        expect(p).toHaveProperty('price');
        expect(p).toHaveProperty('stock');
        expect(p).toHaveProperty('active');
    });

    test('GET /products → all prices are positive numbers', async () => {
        const products = await api.getProducts();
        products.forEach((p) => {
            expect(p.price).toBeGreaterThan(0);
        });
    });

    test('GET /products → all stocks are non-negative', async () => {
        const products = await api.getProducts();
        products.forEach((p) => {
            expect(p.stock).toBeGreaterThanOrEqual(0);
        });
    });

    test('GET /products?category=Electronics → filters by category', async () => {
        const electronics = await api.getProducts({ category: 'Electronics' });

        expect(electronics.length).toBeGreaterThan(0);
        electronics.forEach((p) => expect(p.category).toBe('Electronics'));
    });

    test('GET /products?category=Sports → filters by Sports category', async () => {
        const sports = await api.getProducts({ category: 'Sports' });

        expect(sports.length).toBeGreaterThan(0);
        sports.forEach((p) => expect(p.category).toBe('Sports'));
    });

    test('GET /products?active=true → returns only active products', async () => {
        const active = await api.getProducts({ active: 'true' });

        expect(active.length).toBeGreaterThan(0);
        active.forEach((p) => expect(p.active).toBe(true));
    });

    test('GET /products?active=false → returns only inactive/OOS products', async () => {
        const inactive = await api.getProducts({ active: 'false' });

        expect(inactive.length).toBeGreaterThan(0);
        inactive.forEach((p) => expect(p.active).toBe(false));
    });

    test('GET /products?_limit=2&_page=1 → paginates correctly', async () => {
        const page1 = await api.getProducts({ _limit: 2, _page: 1 });
        const page2 = await api.getProducts({ _limit: 2, _page: 2 });

        expect(page1.length).toBeLessThanOrEqual(2);
        expect(page2.length).toBeLessThanOrEqual(2);

        // Pages should have different products
        if (page1.length > 0 && page2.length > 0) {
            expect(page1[0].id).not.toBe(page2[0].id);
        }
    });

    test('GET /products?_sort=price&_order=asc → returns sorted by price ascending', async () => {
        const products = await api.getProducts({ _sort: 'price', _order: 'asc' });

        for (let i = 0; i < products.length - 1; i++) {
            expect(products[i].price).toBeLessThanOrEqual(products[i + 1].price);
        }
    });

    // ─── READ (Single) ────────────────────────────────────────────

    test('GET /products/1 → returns single product', async () => {
        const product = await api.getProduct(1);

        expect(product.id).toBe(1);
        expect(product.name).toBeTruthy();
    });

    test('GET /products/9999 → returns 404 for missing product', async ({ request }) => {
        const res = await api.get('/products/9999');
        expect(res.status()).toBe(404);
    });

    // ─── CREATE ──────────────────────────────────────────────────

    test('POST /products → creates a new active product', async () => {
        const payload = buildActiveProduct({ category: 'Electronics' });
        const created = await api.createProduct(payload);

        expect(created.id).toBeDefined();
        expect(created.name).toBe(payload.name);
        expect(created.category).toBe('Electronics');
        expect(created.active).toBe(true);
        expect(created.stock).toBeGreaterThan(0);
    });

    test('POST /products → creates an out-of-stock product', async () => {
        const payload = buildOutOfStockProduct();
        const created = await api.createProduct(payload);

        expect(created.active).toBe(false);
        expect(created.stock).toBe(0);
    });

    test('POST /products → price is stored as number, not string', async () => {
        const payload = buildActiveProduct({ price: 199.99 });
        const created = await api.createProduct(payload);

        expect(typeof created.price).toBe('number');
        expect(created.price).toBe(199.99);
    });

    // ─── UPDATE (Full Replace) ────────────────────────────────────

    test('PUT /products/2 → fully replaces product', async () => {
        const replacement = buildActiveProduct({
            name: 'Updated Product Name',
            price: 123.45,
            category: 'Kitchen',
        });

        const updated = await api.updateProduct(2, { ...replacement, id: 2 });

        expect(updated.id).toBe(2);
        expect(updated.name).toBe('Updated Product Name');
        expect(updated.price).toBe(123.45);
        expect(updated.category).toBe('Kitchen');
    });

    // ─── UPDATE (Partial) ────────────────────────────────────────

    test('PATCH /products/3 → updates only stock', async () => {
        const updated = await api.patchProduct(3, { stock: 999 });

        expect(updated.id).toBe(3);
        expect(updated.stock).toBe(999);
        expect(updated.name).toBeTruthy(); // unchanged
    });

    test('PATCH /products/3 → deactivates a product', async () => {
        const updated = await api.patchProduct(3, { active: false, stock: 0 });

        expect(updated.active).toBe(false);
        expect(updated.stock).toBe(0);
    });

    test('PATCH /products/3 → updates price', async () => {
        const updated = await api.patchProduct(3, { price: 25.0 });
        expect(updated.price).toBe(25.0);
    });

    // ─── DELETE ──────────────────────────────────────────────────

    test('DELETE /products/:id → deletes product and verifies 404 after', async ({ request }) => {
        const newProduct = await api.createProduct(buildActiveProduct());
        const deleteId = newProduct.id!;

        await api.deleteProduct(deleteId);

        const res = await api.get(`/products/${deleteId}`);
        expect(res.status()).toBe(404);
    });
});
