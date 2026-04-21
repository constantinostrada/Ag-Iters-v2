/**
 * LAYER: Domain — Value Object
 *
 * TransactionAmount represents a non-negative monetary amount held with
 * at most two decimal places of precision.
 */

import { DomainValidationError } from '../exceptions/DomainValidationError';

export class TransactionAmount {
  private readonly _value: number;

  private constructor(value: number) {
    this._value = value;
  }

  static from(value: number): TransactionAmount {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new DomainValidationError(
        `Invalid TransactionAmount: expected a finite number, received ${String(value)}.`,
      );
    }
    if (value < 0) {
      throw new DomainValidationError(
        `Invalid TransactionAmount: amount must be non-negative, received ${value}.`,
      );
    }
    // Normalise to two decimal places to avoid fp drift.
    const rounded = Math.round(value * 100) / 100;
    return new TransactionAmount(rounded);
  }

  get value(): number {
    return this._value;
  }

  equals(other: TransactionAmount): boolean {
    return this._value === other._value;
  }
}
