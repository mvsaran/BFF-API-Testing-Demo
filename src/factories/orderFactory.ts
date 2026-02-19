import { faker } from '@faker-js/faker';
import { Order } from '../types';

/**
 * Factory for generating fake Order payloads.
 * @param userId - Must reference a real user ID in the mock DB
 * @param productId - Must reference a real product ID in the mock DB
 */
export function buildOrder(userId: number, productId: number, overrides: Partial<Order> = {}): Omit<Order, 'id'> {
    const quantity = faker.number.int({ min: 1, max: 10 });
    const unitPrice = parseFloat(faker.commerce.price({ min: 10, max: 500 }));

    return {
        userId,
        productId,
        quantity,
        status: 'pending',
        total: parseFloat((quantity * unitPrice).toFixed(2)),
        shippingAddress: `${faker.location.streetAddress()}, ${faker.location.city()}, ${faker.location.state()}`,
        notes: faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.3 }) ?? '',
        createdAt: faker.date.recent({ days: 30 }).toISOString(),
        ...overrides,
    };
}

export function buildCompletedOrder(userId: number, productId: number, overrides: Partial<Order> = {}): Omit<Order, 'id'> {
    return buildOrder(userId, productId, { status: 'completed', ...overrides });
}

export function buildCancelledOrder(userId: number, productId: number, overrides: Partial<Order> = {}): Omit<Order, 'id'> {
    return buildOrder(userId, productId, { status: 'cancelled', ...overrides });
}
