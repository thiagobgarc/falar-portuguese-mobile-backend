import type { ColumnType, Generated } from 'kysely';

// One table per module, added here as each module gets a real schema.
// A module's infrastructure layer is the only place allowed to query its own table
// (enforced by the boundaries lint rule) — this interface just gives Kysely the types.
export interface Database {
  users: UsersTable;
}

export interface UsersTable {
  id: Generated<string>;
  email: string;
  password_hash: string;
  display_name: string;
  created_at: ColumnType<Date, string | undefined, never>;
  updated_at: ColumnType<Date, string | undefined, string>;
}
