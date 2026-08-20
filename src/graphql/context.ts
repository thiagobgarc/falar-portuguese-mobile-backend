import type { Kysely } from 'kysely';
import type { Database } from '../shared/db/types.js';
import { createUserModule, type UserModule, type UserId } from '../modules/user/index.js';

export interface GraphQLContext {
  userId: UserId | null;
  userModule: UserModule;
}

export interface AppConfig {
  jwtSecret: string;
}

/** One instance shared across requests — the per-request piece is just reading the Authorization header. */
export function createContextBuilder(db: Kysely<Database>, config: AppConfig) {
  const userModule = createUserModule(db, config);

  return async ({ req }: { req: { headers: { authorization?: string } } }): Promise<GraphQLContext> => {
    const header = req.headers.authorization ?? '';
    const token = header.startsWith('Bearer ') ? header.slice('Bearer '.length) : null;
    const userId = token ? userModule.verifyAccessToken(token) : null;

    return { userId, userModule };
  };
}
