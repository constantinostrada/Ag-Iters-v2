/**
 * LAYER: Domain — Value Object
 *
 * TransactionType enumerates the two accounting kinds of transactions.
 */

import { DomainValidationError } from '../exceptions/DomainValidationError';

export type TransactionTypeValue = 'INCOME' | 'EXPENSE';

const VALID_VALUES: ReadonlySet<string> = new Set<TransactionTypeValue>([
  'INCOME',
  'EXPENSE',
]);

export class TransactionType {
  static readonly INCOME = new TransactionType('INCOME');
  static readonly EXPENSE = new TransactionType('EXPENSE');

  private readonly _value: TransactionTypeValue;

  private constructor(value: TransactionTypeValue) {
    this._value = value;
  }

  static from(raw: string): TransactionType {
    if (!VALID_VALUES.has(raw)) {
      throw new DomainValidationError(
        `"${raw}" is not a valid TransactionType. Allowed values: ${[...VALID_VALUES].join(', ')}.`,
      );
    }
    return new TransactionType(raw as TransactionTypeValue);
  }

  get value(): TransactionTypeValue {
    return this._value;
  }

  isIncome(): boolean {
    return this._value === 'INCOME';
  }

  isExpense(): boolean {
    return this._value === 'EXPENSE';
  }

  equals(other: TransactionType): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
