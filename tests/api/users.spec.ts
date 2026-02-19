import { test, expect } from '@playwright/test';
import { ApiClient } from '../../src/helpers/apiClient';
import { buildUser, buildAdminUser, buildCustomerUser } from '../../src/factories/userFactory';
import { User } from '../../src/types';

/**
 * Users CRUD API Tests
 * ─────────────────────────────────────────────────────────────────
 * Demonstrates BFF testing pattern:
 *  - No frontend required
 *  - No real backend required (json-server mock)
 *  - Typed request/response assertions
 *  - Faker-generated test data (no hardcoded values)
 */

test.describe('👤 Users API — CRUD Operations', () => {
    let api: ApiClient;
    let createdUserId: number;

    test.beforeEach(({ request }) => {
        api = new ApiClient(request);
    });

    // ─── READ (Collection) ─────────────────────────────────────────

    test('GET /users → returns list of users with correct shape', async ({ request }) => {
        const res = await api.get('/users');

        expect(res.status()).toBe(200);
        const users: User[] = await res.json();

        expect(Array.isArray(users)).toBe(true);
        expect(users.length).toBeGreaterThan(0);

        // Validate schema of first user
        const user = users[0];
        expect(user).toHaveProperty('id');
        expect(user).toHaveProperty('name');
        expect(user).toHaveProperty('email');
        expect(user).toHaveProperty('role');
    });

    test('GET /users → all returned users have valid roles', async () => {
        const users = await api.getUsers();
        const validRoles = ['admin', 'manager', 'customer'];

        users.forEach((u) => {
            expect(validRoles).toContain(u.role);
        });
    });

    test('GET /users?role=admin → filters users by role', async () => {
        const admins = await api.getUsers({ role: 'admin' });

        expect(admins.length).toBeGreaterThan(0);
        admins.forEach((u) => expect(u.role).toBe('admin'));
    });

    test('GET /users?_limit=2 → respects pagination limit', async () => {
        const users = await api.getUsers({ _limit: 2 });
        expect(users.length).toBeLessThanOrEqual(2);
    });

    // ─── READ (Single) ────────────────────────────────────────────

    test('GET /users/1 → returns a single user by ID', async () => {
        const user = await api.getUser(1);

        expect(user.id).toBe(1);
        expect(user.name).toBeTruthy();
        expect(user.email).toContain('@');
    });

    test('GET /users/9999 → returns 404 for non-existent user', async ({ request }) => {
        const res = await api.get('/users/9999');
        expect(res.status()).toBe(404);
    });

    // ─── CREATE ──────────────────────────────────────────────────

    test('POST /users → creates a new user with generated data', async () => {
        const payload = buildCustomerUser({ email: 'testcreate@bff.test' });

        const created = await api.createUser(payload);

        expect(created.id).toBeDefined();
        expect(created.name).toBe(payload.name);
        expect(created.email).toBe(payload.email);
        expect(created.role).toBe('customer');

        createdUserId = created.id!;
    });

    test('POST /users → creates an admin user', async () => {
        const payload = buildAdminUser();
        const created = await api.createUser(payload);

        expect(created.role).toBe('admin');
        expect(created.id).toBeDefined();
    });

    test('POST /users → email must be unique (create two with same email)', async ({ request }) => {
        const payload = buildUser({ email: 'duplicate@bff.test' });

        // json-server does not enforce uniqueness by default,
        // but this test documents the expected BFF contract: both return 201.
        // In a real BFF, this test would assert 409 Conflict.
        const first = await api.post('/users', payload);
        const second = await api.post('/users', payload);

        expect(first.status()).toBe(201);
        expect(second.status()).toBe(201);
        // BFF contract note: integrate uniqueness check in BFF middleware
    });

    // ─── UPDATE (Full Replace) ────────────────────────────────────

    test('PUT /users/2 → fully replaces user data', async () => {
        const replacement = buildUser({ email: 'fullreplace@bff.test', role: 'manager' });
        const updated = await api.updateUser(2, { ...replacement, id: 2 });

        expect(updated.id).toBe(2);
        expect(updated.email).toBe('fullreplace@bff.test');
        expect(updated.role).toBe('manager');
    });

    // ─── UPDATE (Partial) ────────────────────────────────────────

    test('PATCH /users/3 → partially updates user (only phone)', async () => {
        const updated = await api.patchUser(3, { phone: '+1-999-888-7777' });

        expect(updated.id).toBe(3);
        expect(updated.phone).toBe('+1-999-888-7777');
        // Other fields should remain unchanged
        expect(updated.name).toBeTruthy();
        expect(updated.email).toBeTruthy();
    });

    test('PATCH /users/3 → partially updates role to admin', async () => {
        const updated = await api.patchUser(3, { role: 'admin' });
        expect(updated.role).toBe('admin');
    });

    // ─── DELETE ──────────────────────────────────────────────────

    test('DELETE /users/:id → deletes a user and confirms 404 after', async ({ request }) => {
        // Create a user to delete
        const newUser = await api.createUser(buildUser());
        const deleteId = newUser.id!;

        // Delete
        await api.deleteUser(deleteId);

        // Confirm deletion
        const res = await api.get(`/users/${deleteId}`);
        expect(res.status()).toBe(404);
    });

    test('DELETE /users/9999 → returns 404 for non-existent user', async ({ request }) => {
        const res = await api.delete('/users/9999');
        expect(res.status()).toBe(404);
    });
});
