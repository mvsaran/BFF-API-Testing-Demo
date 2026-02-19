import { APIRequestContext, APIResponse, expect } from '@playwright/test';
import { User, Product, Order } from '../types';

/**
 * ApiClient wraps Playwright's APIRequestContext to provide typed,
 * reusable methods for all BFF REST endpoints.
 */
export class ApiClient {
    constructor(private request: APIRequestContext, private baseURL: string = 'http://localhost:3001') { }

    // ─── Generic HTTP Methods ────────────────────────────────────────────────

    async get(path: string, params?: Record<string, string | number>): Promise<APIResponse> {
        const url = new URL(path, this.baseURL);
        if (params) {
            Object.entries(params).forEach(([k, v]) => url.searchParams.append(k, String(v)));
        }
        return this.request.get(url.toString());
    }

    async post(path: string, body: unknown): Promise<APIResponse> {
        return this.request.post(`${this.baseURL}${path}`, {
            data: body,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    async put(path: string, body: unknown): Promise<APIResponse> {
        return this.request.put(`${this.baseURL}${path}`, {
            data: body,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    async patch(path: string, body: unknown): Promise<APIResponse> {
        return this.request.patch(`${this.baseURL}${path}`, {
            data: body,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    async delete(path: string): Promise<APIResponse> {
        return this.request.delete(`${this.baseURL}${path}`);
    }

    // ─── Users ───────────────────────────────────────────────────────────────

    async getUsers(params?: Record<string, string | number>): Promise<User[]> {
        const res = await this.get('/users', params);
        expect(res.status()).toBe(200);
        return res.json();
    }

    async getUser(id: number): Promise<User> {
        const res = await this.get(`/users/${id}`);
        return res.json();
    }

    async createUser(payload: Omit<User, 'id'>): Promise<User> {
        const res = await this.post('/users', payload);
        expect(res.status()).toBe(201);
        return res.json();
    }

    async updateUser(id: number, payload: Partial<User>): Promise<User> {
        const res = await this.put(`/users/${id}`, payload);
        expect(res.status()).toBe(200);
        return res.json();
    }

    async patchUser(id: number, payload: Partial<User>): Promise<User> {
        const res = await this.patch(`/users/${id}`, payload);
        expect(res.status()).toBe(200);
        return res.json();
    }

    async deleteUser(id: number): Promise<void> {
        const res = await this.delete(`/users/${id}`);
        expect(res.status()).toBe(200);
    }

    // ─── Products ────────────────────────────────────────────────────────────

    async getProducts(params?: Record<string, string | number>): Promise<Product[]> {
        const res = await this.get('/products', params);
        expect(res.status()).toBe(200);
        return res.json();
    }

    async getProduct(id: number): Promise<Product> {
        const res = await this.get(`/products/${id}`);
        return res.json();
    }

    async createProduct(payload: Omit<Product, 'id'>): Promise<Product> {
        const res = await this.post('/products', payload);
        expect(res.status()).toBe(201);
        return res.json();
    }

    async updateProduct(id: number, payload: Partial<Product>): Promise<Product> {
        const res = await this.put(`/products/${id}`, payload);
        expect(res.status()).toBe(200);
        return res.json();
    }

    async patchProduct(id: number, payload: Partial<Product>): Promise<Product> {
        const res = await this.patch(`/products/${id}`, payload);
        expect(res.status()).toBe(200);
        return res.json();
    }

    async deleteProduct(id: number): Promise<void> {
        const res = await this.delete(`/products/${id}`);
        expect(res.status()).toBe(200);
    }

    // ─── Orders ──────────────────────────────────────────────────────────────

    async getOrders(params?: Record<string, string | number>): Promise<Order[]> {
        const res = await this.get('/orders', params);
        expect(res.status()).toBe(200);
        return res.json();
    }

    async getOrder(id: number): Promise<Order> {
        const res = await this.get(`/orders/${id}`);
        return res.json();
    }

    async createOrder(payload: Omit<Order, 'id'>): Promise<Order> {
        const res = await this.post('/orders', payload);
        expect(res.status()).toBe(201);
        return res.json();
    }

    async updateOrder(id: number, payload: Partial<Order>): Promise<Order> {
        const res = await this.put(`/orders/${id}`, payload);
        expect(res.status()).toBe(200);
        return res.json();
    }

    async patchOrder(id: number, payload: Partial<Order>): Promise<Order> {
        const res = await this.patch(`/orders/${id}`, payload);
        expect(res.status()).toBe(200);
        return res.json();
    }

    async deleteOrder(id: number): Promise<void> {
        const res = await this.delete(`/orders/${id}`);
        expect(res.status()).toBe(200);
    }

    // ─── Assertion Helpers ───────────────────────────────────────────────────

    async assertStatus(res: APIResponse, expectedStatus: number): Promise<void> {
        expect(res.status(), `Expected status ${expectedStatus}, got ${res.status()}`).toBe(expectedStatus);
    }

    async assertNotFound(res: APIResponse): Promise<void> {
        expect(res.status()).toBe(404);
    }
}
