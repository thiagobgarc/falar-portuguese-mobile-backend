import type { Kysely } from 'kysely';
import type { Database } from '../../shared/db/types.js';
import { GetCurrentUserUseCase } from './application/use-cases/get-current-user.js';
import { SignInUseCase } from './application/use-cases/sign-in.js';
import { SignUpUseCase } from './application/use-cases/sign-up.js';
import { BcryptPasswordHasher } from './infrastructure/bcrypt-password-hasher.js';
import { JwtTokenService } from './infrastructure/jwt-token-service.js';
import { KyselyUserRepository } from './infrastructure/kysely-user-repository.js';
import { typeDefs } from './graphql/typeDefs.js';
import { resolvers } from './graphql/resolvers.js';
import type { UserId } from './domain/user.js';

export type { UserId } from './domain/user.js';

export interface UserModule {
  signUp: SignUpUseCase;
  signIn: SignInUseCase;
  getCurrentUser: GetCurrentUserUseCase;
  /** Exposed so the root GraphQL context can turn an Authorization header into a userId without reaching into this module's internals. */
  verifyAccessToken(token: string): UserId | null;
}

export function createUserModule(db: Kysely<Database>, config: { jwtSecret: string }): UserModule {
  const repository = new KyselyUserRepository(db);
  const hasher = new BcryptPasswordHasher();
  const tokens = new JwtTokenService(config.jwtSecret);

  return {
    signUp: new SignUpUseCase(repository, hasher, tokens),
    signIn: new SignInUseCase(repository, hasher, tokens),
    getCurrentUser: new GetCurrentUserUseCase(repository),
    verifyAccessToken: (token) => tokens.verify(token),
  };
}

export { typeDefs as userTypeDefs, resolvers as userResolvers };
