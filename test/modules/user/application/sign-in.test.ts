import { describe, expect, it } from 'vitest';
import { SignUpUseCase } from '../../../../src/modules/user/application/use-cases/sign-up.js';
import { SignInUseCase } from '../../../../src/modules/user/application/use-cases/sign-in.js';
import { InvalidCredentialsError } from '../../../../src/modules/user/application/errors.js';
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

function makeUseCases() {
  const repository = new InMemoryUserRepository();
  return {
    signUp: new SignUpUseCase(repository, noopHasher, fakeTokens),
    signIn: new SignInUseCase(repository, noopHasher, fakeTokens),
  };
}

describe('SignInUseCase', () => {
  it('signs in with correct credentials', async () => {
    const { signUp, signIn } = makeUseCases();
    await signUp.execute({ email: 'ana@example.com', password: 'correct horse', displayName: 'Ana' });

    const result = await signIn.execute({ email: 'ana@example.com', password: 'correct horse' });

    expect(result.user.email).toBe('ana@example.com');
  });

  it('rejects an unknown email', async () => {
    const { signIn } = makeUseCases();

    await expect(signIn.execute({ email: 'nobody@example.com', password: 'whatever' })).rejects.toBeInstanceOf(
      InvalidCredentialsError,
    );
  });

  it('rejects a wrong password without revealing whether the email exists', async () => {
    const { signUp, signIn } = makeUseCases();
    await signUp.execute({ email: 'ana@example.com', password: 'correct horse', displayName: 'Ana' });

    await expect(signIn.execute({ email: 'ana@example.com', password: 'wrong password' })).rejects.toBeInstanceOf(
      InvalidCredentialsError,
    );
  });
});
