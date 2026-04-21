/**
 * LAYER: Domain — Exception
 *
 * ValidationError is thrown by input validators (e.g. validateTransaction)
 * when incoming data fails a field-level check. It carries the offending
 * `field` name so upper layers can build field-specific error responses.
 */
export class ValidationError extends Error {
  readonly name = 'ValidationError';
  readonly field: string;

  constructor(field: string, message: string) {
    super(`${field}: ${message}`);
    this.field = field;
    // Restore prototype chain in TypeScript when extending built-ins.
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
