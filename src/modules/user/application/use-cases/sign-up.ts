import { Email } from '../../domain/email.js';
import type { User } from '../../domain/user.js';
import type { UserRepository } from '../../domain/user-repository.js';
import { EmailAlreadyInUseError } from '../errors.js';
import type { PasswordHasher } from '../ports/password-hasher.js';
import type { TokenService } from '../ports/token-service.js';

export interface SignUpInput {
  email: string;
  password: string;
  displayName: string;
}

export interface AuthResult {
  user: User;
  accessToken: string;
}

export class SignUpUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async execute(input: SignUpInput): Promise<AuthResult> {
    const email = Email.create(input.email);

    const existing = await this.users.findByEmail(email.value);
    if (existing) throw new EmailAlreadyInUseError();

    const passwordHash = await this.hasher.hash(input.password);
    const user = await this.users.create({
      email: email.value,
      displayName: input.displayName.trim(),
      passwordHash,
    });

    return { user, accessToken: this.tokens.issue(user.id) };
  }
}
