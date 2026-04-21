/**
 * LAYER: Domain — Exception
 *
 * DomainValidationError is thrown whenever a domain invariant is violated.
 * Upper layers (application, interfaces) may catch this to decide how to
 * respond (e.g. HTTP 400 Bad Request).
 */
export class DomainValidationError extends Error {
  readonly name = 'DomainValidationError';

  constructor(message: string) {
    super(message);
    // Restore prototype chain in TypeScript when extending built-ins.
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
