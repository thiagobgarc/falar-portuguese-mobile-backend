import type { Id } from '../../../shared/kernel/id.js';

export type UserId = Id<'UserId'>;

export interface User {
  readonly id: UserId;
  readonly email: string;
  readonly displayName: string;
  readonly passwordHash: string;
  readonly createdAt: Date;
}
