/**
 * LAYER: Domain — Value Object
 *
 * TransactionCategory is a short, normalised label used to group transactions
 * (e.g. "groceries", "salary").
 */

import { DomainValidationError } from '../exceptions/DomainValidationError';

const MAX_LENGTH = 64;

export class TransactionCategory {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  static from(raw: string): TransactionCategory {
    if (typeof raw !== 'string') {
      throw new DomainValidationError(
        'Invalid TransactionCategory: expected a string.',
      );
    }
    const trimmed = raw.trim();
    if (trimmed.length === 0) {
      throw new DomainValidationError(
        'Invalid TransactionCategory: must not be empty.',
      );
    }
    if (trimmed.length > MAX_LENGTH) {
      throw new DomainValidationError(
        `Invalid TransactionCategory: must not exceed ${MAX_LENGTH} characters.`,
      );
    }
    return new TransactionCategory(trimmed);
  }

  get value(): string {
    return this._value;
  }

  equals(other: TransactionCategory): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
