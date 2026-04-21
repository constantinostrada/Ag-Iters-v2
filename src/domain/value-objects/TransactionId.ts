/**
 * LAYER: Domain — Value Object
 *
 * TransactionId wraps a raw string UUID so that identifiers are always
 * well-formed and carry semantic meaning throughout the domain.
 */

import { DomainValidationError } from '../exceptions/DomainValidationError';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export class TransactionId {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  static from(value: string): TransactionId {
    if (!value || !UUID_REGEX.test(value)) {
      throw new DomainValidationError(
        `Invalid TransactionId: "${value}" is not a valid UUID v1–v5.`,
      );
    }
    return new TransactionId(value);
  }

  get value(): string {
    return this._value;
  }

  equals(other: TransactionId): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
