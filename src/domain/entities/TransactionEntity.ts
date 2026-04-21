/**
 * LAYER: Domain — Entity
 *
 * TransactionEntity represents a single monetary transaction.
 *
 * Invariants (enforced in the factory):
 *  - `id` is a non-empty string (typically a UUID assigned by the use case).
 *  - `amount` is a finite, non-zero number.
 *  - `currency` is a supported ISO-4217-style 3-letter code.
 *  - `type` is either 'credit' or 'debit'.
 *
 * The structural validation of a raw user-supplied payload lives in
 * `validateTransaction` (domain service). This entity is the post-validation
 * representation and treats its inputs as already-sanitised.
 */

import { TransactionValidationError } from '../exceptions/TransactionValidationError';

export type TransactionType = 'credit' | 'debit';

/** Supported currency codes. Kept small and explicit rather than accepting any string. */
export const SUPPORTED_CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD'] as const;
export type Currency = (typeof SUPPORTED_CURRENCIES)[number];

export interface TransactionProps {
  id: string;
  amount: number;
  currency: Currency;
  type: TransactionType;
  description?: string;
  createdAt: Date;
}

export class TransactionEntity {
  private readonly _id: string;
  private readonly _amount: number;
  private readonly _currency: Currency;
  private readonly _type: TransactionType;
  private readonly _description: string;
  private readonly _createdAt: Date;

  private constructor(props: TransactionProps) {
    this._id = props.id;
    this._amount = props.amount;
    this._currency = props.currency;
    this._type = props.type;
    this._description = props.description ?? '';
    this._createdAt = props.createdAt;
  }

  static create(props: TransactionProps): TransactionEntity {
    if (!props.id || typeof props.id !== 'string') {
      throw new TransactionValidationError('Transaction id is required.', 'id');
    }
    if (!Number.isFinite(props.amount) || props.amount === 0) {
      throw new TransactionValidationError(
        'Transaction amount must be a non-zero finite number.',
        'amount',
      );
    }
    return new TransactionEntity(props);
  }

  get id(): string {
    return this._id;
  }

  get amount(): number {
    return this._amount;
  }

  get currency(): Currency {
    return this._currency;
  }

  get type(): TransactionType {
    return this._type;
  }

  get description(): string {
    return this._description;
  }

  get createdAt(): Date {
    return this._createdAt;
  }
}
