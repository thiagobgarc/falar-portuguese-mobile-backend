import type { User, UserId } from '../../domain/user.js';
import type { UserRepository } from '../../domain/user-repository.js';

export class GetCurrentUserUseCase {
  constructor(private readonly users: UserRepository) {}

  async execute(userId: UserId | null): Promise<User | null> {
    if (!userId) return null;
    return this.users.findById(userId);
  }
}
