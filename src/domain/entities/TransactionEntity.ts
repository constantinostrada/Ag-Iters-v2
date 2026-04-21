/**
 * LAYER: Domain — Entity
 *
 * TransactionEntity represents a single financial movement (income or
 * expense) recorded against a category at a specific moment in time.
 *
 * Invariants are enforced via its value objects; the entity itself simply
 * composes them and exposes read-only accessors.
 */

import { DomainValidationError } from '../exceptions/DomainValidationError';
import type { TransactionAmount } from '../value-objects/TransactionAmount';
import type { TransactionCategory } from '../value-objects/TransactionCategory';
import type { TransactionId } from '../value-objects/TransactionId';
import type { TransactionType } from '../value-objects/TransactionType';

export interface TransactionProps {
  id: TransactionId;
  type: TransactionType;
  amount: TransactionAmount;
  category: TransactionCategory;
  occurredAt: Date;
  description?: string;
}

export class TransactionEntity {
  private readonly _id: TransactionId;
  private readonly _type: TransactionType;
  private readonly _amount: TransactionAmount;
  private readonly _category: TransactionCategory;
  private readonly _occurredAt: Date;
  private readonly _description: string;

  private constructor(props: Required<TransactionProps>) {
    this._id = props.id;
    this._type = props.type;
    this._amount = props.amount;
    this._category = props.category;
    this._occurredAt = props.occurredAt;
    this._description = props.description;
  }

  static create(props: TransactionProps): TransactionEntity {
    if (!(props.occurredAt instanceof Date) || Number.isNaN(props.occurredAt.getTime())) {
      throw new DomainValidationError(
        'TransactionEntity requires a valid occurredAt Date.',
      );
    }
    const description = props.description ?? '';
    if (description.length > 2000) {
      throw new DomainValidationError(
        'Transaction description must not exceed 2 000 characters.',
      );
    }
    return new TransactionEntity({ ...props, description });
  }

  get id(): TransactionId {
    return this._id;
  }

  get type(): TransactionType {
    return this._type;
  }

  get amount(): TransactionAmount {
    return this._amount;
  }

  get category(): TransactionCategory {
    return this._category;
  }

  get occurredAt(): Date {
    return this._occurredAt;
  }

  get description(): string {
    return this._description;
  }

  equals(other: TransactionEntity): boolean {
    return this._id.equals(other._id);
  }
}
