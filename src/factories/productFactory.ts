import { faker } from '@faker-js/faker';
import { Product } from '../types';

const CATEGORIES = ['Electronics', 'Sports', 'Kitchen', 'Clothing', 'Books', 'Toys'];

/**
 * Factory for generating fake Product payloads.
 */
export function buildProduct(overrides: Partial<Product> = {}): Omit<Product, 'id'> {
    const category = faker.helpers.arrayElement(CATEGORIES);
    return {
        name: faker.commerce.productName(),
        category,
        price: parseFloat(faker.commerce.price({ min: 5, max: 999, dec: 2 })),
        stock: faker.number.int({ min: 0, max: 500 }),
        sku: `${category.substring(0, 3).toUpperCase()}-${faker.string.alphanumeric(6).toUpperCase()}`,
        active: faker.datatype.boolean(0.8), // 80% chance active
        description: faker.commerce.productDescription(),
        createdAt: faker.date.recent({ days: 90 }).toISOString(),
        ...overrides,
    };
}

export function buildActiveProduct(overrides: Partial<Product> = {}): Omit<Product, 'id'> {
    return buildProduct({ active: true, stock: faker.number.int({ min: 1, max: 500 }), ...overrides });
}

export function buildOutOfStockProduct(overrides: Partial<Product> = {}): Omit<Product, 'id'> {
    return buildProduct({ active: false, stock: 0, ...overrides });
}
