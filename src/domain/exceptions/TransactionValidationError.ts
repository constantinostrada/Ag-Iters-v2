/**
 * LAYER: Domain — Exception
 *
 * TransactionValidationError is thrown when a transaction payload fails
 * validation. It optionally carries the offending `field` so that the
 * interfaces layer can surface it to API clients (HTTP 400 body).
 *
 * NOTE: We keep this separate from DomainValidationError because transaction
 * validation has a distinct wire contract ({ error, field? }) and we do not
 * want to widen the generic DomainValidationError class with optional
 * transaction-specific metadata.
 */
export class TransactionValidationError extends Error {
  readonly name = 'TransactionValidationError';
  readonly field?: string;

  constructor(message: string, field?: string) {
    super(message);
    this.field = field;
    // Restore prototype chain in TypeScript when extending built-ins.
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
