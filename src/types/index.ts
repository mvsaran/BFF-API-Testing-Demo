// ─── Entity Types ────────────────────────────────────────────────────────────

export interface User {
    id?: number;
    name: string;
    email: string;
    role: 'admin' | 'manager' | 'customer';
    phone?: string;
    address?: string;
    createdAt?: string;
}

export interface Product {
    id?: number;
    name: string;
    category: string;
    price: number;
    stock: number;
    sku?: string;
    active: boolean;
    description?: string;
    createdAt?: string;
}

export interface Order {
    id?: number;
    userId: number;
    productId: number;
    quantity: number;
    status: 'pending' | 'shipped' | 'completed' | 'cancelled';
    total: number;
    shippingAddress?: string;
    notes?: string;
    createdAt?: string;
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ApiResponse<T> {
    status: number;
    body: T;
    headers: Record<string, string>;
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
}
