import { Email } from '../../domain/email.js';
import type { UserRepository } from '../../domain/user-repository.js';
import { InvalidCredentialsError } from '../errors.js';
import type { PasswordHasher } from '../ports/password-hasher.js';
import type { TokenService } from '../ports/token-service.js';
import type { AuthResult } from './sign-up.js';

export interface SignInInput {
  email: string;
  password: string;
}

export class SignInUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async execute(input: SignInInput): Promise<AuthResult> {
    const email = Email.create(input.email);
    const user = await this.users.findByEmail(email.value);
    // Same error for "no such user" and "wrong password" — distinguishing them lets an
    // attacker enumerate which emails have accounts.
    if (!user) throw new InvalidCredentialsError();

    const valid = await this.hasher.verify(input.password, user.passwordHash);
    if (!valid) throw new InvalidCredentialsError();

    return { user, accessToken: this.tokens.issue(user.id) };
  }
}
