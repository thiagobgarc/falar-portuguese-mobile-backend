import { describe, expect, it } from 'vitest';
import { SignUpUseCase } from '../../../../src/modules/user/application/use-cases/sign-up.js';
import { EmailAlreadyInUseError } from '../../../../src/modules/user/application/errors.js';
import { InvalidEmailError } from '../../../../src/modules/user/domain/email.js';
import { newId } from '../../../../src/shared/kernel/id.js';
import type { User, UserId } from '../../../../src/modules/user/domain/user.js';
import type { UserRepository } from '../../../../src/modules/user/domain/user-repository.js';
import type { PasswordHasher } from '../../../../src/modules/user/application/ports/password-hasher.js';
import type { TokenService } from '../../../../src/modules/user/application/ports/token-service.js';

class InMemoryUserRepository implements UserRepository {
  private users: User[] = [];

  async findByEmail(email: string) {
    return this.users.find((u) => u.email === email) ?? null;
  }

  async findById(id: UserId) {
    return this.users.find((u) => u.id === id) ?? null;
  }

  async create(input: { email: string; displayName: string; passwordHash: string }) {
    const user: User = { id: newId<'UserId'>(), createdAt: new Date(), ...input };
    this.users.push(user);
    return user;
  }
}

const noopHasher: PasswordHasher = {
  hash: async (plaintext) => `hashed:${plaintext}`,
  verify: async (plaintext, hash) => hash === `hashed:${plaintext}`,
};

const fakeTokens: TokenService = {
  issue: (userId) => `token:${userId}`,
  verify: (token) => (token.startsWith('token:') ? (token.slice('token:'.length) as UserId) : null),
};

function makeUseCase() {
  const repository = new InMemoryUserRepository();
  return { useCase: new SignUpUseCase(repository, noopHasher, fakeTokens), repository };
}

describe('SignUpUseCase', () => {
  it('creates a user and issues an access token', async () => {
    const { useCase } = makeUseCase();

    const result = await useCase.execute({ email: 'Ana@Example.com', password: 'correct horse', displayName: 'Ana' });

    expect(result.user.email).toBe('ana@example.com');
    expect(result.accessToken).toBe(`token:${result.user.id}`);
  });

  it('rejects a duplicate email', async () => {
    const { useCase } = makeUseCase();
    await useCase.execute({ email: 'ana@example.com', password: 'correct horse', displayName: 'Ana' });

    await expect(
      useCase.execute({ email: 'ana@example.com', password: 'another password', displayName: 'Ana 2' }),
    ).rejects.toBeInstanceOf(EmailAlreadyInUseError);
  });

  it('rejects an invalid email', async () => {
    const { useCase } = makeUseCase();

    await expect(
      useCase.execute({ email: 'not-an-email', password: 'correct horse', displayName: 'Ana' }),
    ).rejects.toBeInstanceOf(InvalidEmailError);
  });
});
