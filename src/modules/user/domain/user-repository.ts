import type { User, UserId } from './user.js';

// Interface lives in the domain layer; infrastructure/kysely-user-repository.ts is the only implementation.
// Use cases depend on this interface, never on Kysely directly, so a use case's tests can supply an in-memory fake.
export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: UserId): Promise<User | null>;
  create(input: { email: string; displayName: string; passwordHash: string }): Promise<User>;
}
