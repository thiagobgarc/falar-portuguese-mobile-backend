import type { UserId } from '../../domain/user.js';

export interface TokenService {
  issue(userId: UserId): string;
  /** Returns null rather than throwing on an expired/invalid/tampered token — callers treat that as "not signed in". */
  verify(token: string): UserId | null;
}
