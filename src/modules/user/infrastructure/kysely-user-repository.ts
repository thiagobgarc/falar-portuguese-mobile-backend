import type { Kysely, Selectable } from 'kysely';
import type { Database, UsersTable } from '../../../shared/db/types.js';
import { newId } from '../../../shared/kernel/id.js';
import type { User, UserId } from '../domain/user.js';
import type { UserRepository } from '../domain/user-repository.js';

export class KyselyUserRepository implements UserRepository {
  constructor(private readonly db: Kysely<Database>) {}

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.db.selectFrom('users').selectAll().where('email', '=', email).executeTakeFirst();
    return row ? toDomain(row) : null;
  }

  async findById(id: UserId): Promise<User | null> {
    const row = await this.db.selectFrom('users').selectAll().where('id', '=', id).executeTakeFirst();
    return row ? toDomain(row) : null;
  }

  async create(input: { email: string; displayName: string; passwordHash: string }): Promise<User> {
    const row = await this.db
      .insertInto('users')
      .values({
        id: newId<'UserId'>(),
        email: input.email,
        display_name: input.displayName,
        password_hash: input.passwordHash,
      })
      .returningAll()
      .executeTakeFirstOrThrow();
    return toDomain(row);
  }
}

function toDomain(row: Selectable<UsersTable>): User {
  return {
    id: row.id as UserId,
    email: row.email,
    displayName: row.display_name,
    passwordHash: row.password_hash,
    createdAt: row.created_at,
  };
}
