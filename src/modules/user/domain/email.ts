import { DomainError } from '../../../shared/kernel/errors.js';

export class InvalidEmailError extends DomainError {
  readonly code = 'INVALID_EMAIL';
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Normalizes to lowercase at construction so callers never have to worry about case-sensitive duplicate accounts. */
export class Email {
  private constructor(readonly value: string) {}

  static create(raw: string): Email {
    const normalized = raw.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalized)) {
      throw new InvalidEmailError(`"${raw}" is not a valid email address`);
    }
    return new Email(normalized);
  }
}
