import { test, expect } from '@playwright/test';
import { ApiClient } from '../../src/helpers/apiClient';
import { buildUser } from '../../src/factories/userFactory';
import { buildActiveProduct } from '../../src/factories/productFactory';
import { buildOrder } from '../../src/factories/orderFactory';

/**
 * BFF Integration Scenario Tests
 * ─────────────────────────────────────────────────────────────────
 * These tests simulate what a Backend for Frontend (BFF) layer does:
 * orchestrating multiple API calls to compose data for a frontend view.
 *
 * Key principle: No frontend needed. No real backend needed.
 * The mock server (json-server) acts as the BFF's downstream service.
 *
 * Scenarios:
 *  1. Full order lifecycle (user → product → order → verify)
 *  2. Dashboard data aggregation
 *  3. Cancel order and verify state
 *  4. User order history with filtering
 *  5. Inventory check before ordering
 */

test.describe('🔗 BFF Integration Scenarios', () => {
    let api: ApiClient;

    test.beforeEach(({ request }) => {
        api = new ApiClient(request);
    });

    // ─── Scenario 1: Full Order Lifecycle ────────────────────────
    test('Scenario: New user registers and places an order', async ({ request }) => {
        // Step 1: BFF creates a new customer account
        const userPayload = buildUser({ role: 'customer', email: 'newcustomer@bff.test' });
        const user = await api.createUser(userPayload);
        expect(user.id).toBeDefined();
        console.log(`  ✅ User created: ID=${user.id}, name=${user.name}`);

        // Step 2: BFF fetches an available product for the checkout page
        const products = await api.getProducts({ active: 'true', _limit: 1 });
        expect(products.length).toBeGreaterThan(0);
        const product = products[0];
        console.log(`  ✅ Product selected: ID=${product.id}, name=${product.name}, price=${product.price}`);

        // Step 3: BFF creates an order linking user + product
        const orderPayload = buildOrder(user.id!, product.id!, {
            quantity: 2,
            total: product.price * 2,
            shippingAddress: user.address,
        });
        const order = await api.createOrder(orderPayload);
        expect(order.id).toBeDefined();
        expect(order.userId).toBe(user.id);
        expect(order.productId).toBe(product.id);
        expect(order.status).toBe('pending');
        console.log(`  ✅ Order created: ID=${order.id}, status=${order.status}, total=${order.total}`);

        // Step 4: BFF verifies the order is retrievable (confirmation page)
        const retrieved = await api.getOrder(order.id!);
        expect(retrieved.userId).toBe(user.id);
        expect(retrieved.total).toBe(order.total);
        console.log(`  ✅ Order verified: retrieval confirmed`);
    });

    // ─── Scenario 2: Dashboard Data Aggregation ──────────────────
    test('Scenario: Dashboard aggregates users, products, and orders', async () => {
        // BFF fetches summary data for the admin dashboard in parallel
        const [users, products, orders] = await Promise.all([
            api.getUsers(),
            api.getProducts(),
            api.getOrders(),
        ]);

        // Validate dashboard data integrity
        expect(users.length).toBeGreaterThan(0);
        expect(products.length).toBeGreaterThan(0);
        expect(orders.length).toBeGreaterThan(0);

        // BFF calculates summary metrics
        const totalRevenue = orders
            .filter((o) => o.status === 'completed')
            .reduce((sum, o) => sum + o.total, 0);

        const activeProducts = products.filter((p) => p.active).length;
        const pendingOrders = orders.filter((o) => o.status === 'pending').length;

        console.log(`  ✅ Dashboard metrics:`);
        console.log(`     Users: ${users.length}`);
        console.log(`     Active Products: ${activeProducts}/${products.length}`);
        console.log(`     Pending Orders: ${pendingOrders}`);
        console.log(`     Total Revenue (completed): $${totalRevenue.toFixed(2)}`);

        expect(typeof totalRevenue).toBe('number');
        expect(activeProducts).toBeGreaterThan(0);
    });

    // ─── Scenario 3: Order Cancellation Flow ─────────────────────
    test('Scenario: User cancels an order and confirms status update', async () => {
        const SEED_USER_ID = 2;
        const SEED_PRODUCT_ID = 1;

        // Step 1: Create a new order
        const order = await api.createOrder(
            buildOrder(SEED_USER_ID, SEED_PRODUCT_ID, { status: 'pending' })
        );
        expect(order.status).toBe('pending');
        console.log(`  ✅ Order ${order.id} created: status=pending`);

        // Step 2: BFF ships the order (warehouse confirmation)
        const shipped = await api.patchOrder(order.id!, { status: 'shipped' });
        expect(shipped.status).toBe('shipped');
        console.log(`  ✅ Order ${order.id} updated: status=shipped`);

        // Step 3: User requests cancellation — BFF overrides to cancelled
        const cancelled = await api.patchOrder(order.id!, { status: 'cancelled' });
        expect(cancelled.status).toBe('cancelled');
        console.log(`  ✅ Order ${order.id} cancelled`);

        // Step 4: Verify the final state persists
        const final = await api.getOrder(order.id!);
        expect(final.status).toBe('cancelled');
        console.log(`  ✅ Final state verified: status=cancelled`);
    });

    // ─── Scenario 4: User Order History ──────────────────────────
    test('Scenario: Fetch and filter a user\'s order history', async () => {
        const TARGET_USER_ID = 2;

        // Step 1: Verify the user exists
        const user = await api.getUser(TARGET_USER_ID);
        expect(user.id).toBe(TARGET_USER_ID);
        console.log(`  ✅ User loaded: ${user.name}`);

        // Step 2: BFF fetches all orders for this user
        const userOrders = await api.getOrders({ userId: TARGET_USER_ID });
        expect(userOrders.length).toBeGreaterThan(0);
        userOrders.forEach((o) => expect(o.userId).toBe(TARGET_USER_ID));
        console.log(`  ✅ User has ${userOrders.length} orders`);

        // Step 3: BFF filters to show only active (non-cancelled) orders
        const activeOrders = userOrders.filter((o) => o.status !== 'cancelled');
        console.log(`  ✅ Active orders: ${activeOrders.length}`);

        // Step 4: BFF calculates total spend
        const totalSpent = activeOrders.reduce((sum, o) => sum + o.total, 0);
        console.log(`  ✅ Total spent: $${totalSpent.toFixed(2)}`);

        expect(typeof totalSpent).toBe('number');
    });

    // ─── Scenario 5: Inventory Check Before Order ─────────────────
    test('Scenario: BFF checks product stock before allowing order creation', async () => {
        // Step 1: Fetch all products and identify in-stock vs out-of-stock
        const allProducts = await api.getProducts();
        const inStock = allProducts.filter((p) => p.stock > 0 && p.active);
        const outOfStock = allProducts.filter((p) => p.stock === 0 || !p.active);

        expect(inStock.length).toBeGreaterThan(0);
        console.log(`  ✅ In-stock products: ${inStock.length}`);
        console.log(`  ✅ Out-of-stock/inactive: ${outOfStock.length}`);

        // Step 2: Create a user who wants to order
        const user = await api.createUser(buildUser({ role: 'customer' }));

        // Step 3: Attempt to order an in-stock product (should succeed)
        const availableProduct = inStock[0];
        const order = await api.createOrder(
            buildOrder(user.id!, availableProduct.id!, {
                quantity: 1,
                total: availableProduct.price,
            })
        );
        expect(order.status).toBe('pending');
        console.log(`  ✅ Order created for in-stock product: ${availableProduct.name}`);

        // Step 4: Add a new out-of-stock product
        const oosProduct = await api.createProduct({
            name: 'Out of Stock Item',
            category: 'Electronics',
            price: 49.99,
            stock: 0,
            active: false,
            description: 'Currently unavailable',
        });

        // BFF should reject orders for inactive products
        // (This documents the BFF contract; real BFF would return 422/400)
        const oosProductFetched = await api.getProduct(oosProduct.id!);
        expect(oosProductFetched.active).toBe(false);
        expect(oosProductFetched.stock).toBe(0);
        console.log(`  ✅ Out-of-stock product verified: active=${oosProductFetched.active}, stock=${oosProductFetched.stock}`);
    });

    // ─── Scenario 6: Admin Product Management ─────────────────────
    test('Scenario: Admin creates, updates, and archives a product', async () => {
        // Step 1: Admin creates a new product
        const product = await api.createProduct(
            buildActiveProduct({ name: 'New Collection Jacket', category: 'Clothing', price: 89.99 })
        );
        expect(product.active).toBe(true);
        console.log(`  ✅ Product created: ID=${product.id}`);

        // Step 2: Admin updates the price after a sale
        const discounted = await api.patchProduct(product.id!, { price: 59.99 });
        expect(discounted.price).toBe(59.99);
        console.log(`  ✅ Price reduced to $59.99`);

        // Step 3: Admin updates stock after inventory
        const stocked = await api.patchProduct(product.id!, { stock: 250 });
        expect(stocked.stock).toBe(250);
        console.log(`  ✅ Stock updated: 250 units`);

        // Step 4: Admin archives (deactivates) the product end-of-season
        const archived = await api.patchProduct(product.id!, { active: false });
        expect(archived.active).toBe(false);
        console.log(`  ✅ Product archived (deactivated)`);

        // Step 5: Product no longer shows in active listing
        const activeProducts = await api.getProducts({ active: 'true' });
        const found = activeProducts.find((p) => p.id === product.id);
        expect(found).toBeUndefined();
        console.log(`  ✅ Product no longer in active listings`);
    });
});
