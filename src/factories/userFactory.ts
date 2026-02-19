import { faker } from '@faker-js/faker';
import { User } from '../types';

/**
 * Factory for generating fake User payloads.
 * Use in tests to avoid hardcoded test data.
 */
export function buildUser(overrides: Partial<User> = {}): Omit<User, 'id'> {
    return {
        name: faker.person.fullName(),
        email: faker.internet.email().toLowerCase(),
        role: faker.helpers.arrayElement(['admin', 'manager', 'customer']),
        phone: faker.phone.number(),
        address: `${faker.location.streetAddress()}, ${faker.location.city()}, ${faker.location.state()} ${faker.location.zipCode()}`,
        createdAt: faker.date.recent({ days: 30 }).toISOString(),
        ...overrides,
    };
}

export function buildAdminUser(overrides: Partial<User> = {}): Omit<User, 'id'> {
    return buildUser({ role: 'admin', ...overrides });
}

export function buildCustomerUser(overrides: Partial<User> = {}): Omit<User, 'id'> {
    return buildUser({ role: 'customer', ...overrides });
}
