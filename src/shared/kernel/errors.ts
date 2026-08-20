/** Base for domain/application errors that a GraphQL resolver knows how to map to a specific error code, as opposed to an unexpected exception. */
export abstract class DomainError extends Error {
  abstract readonly code: string;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
