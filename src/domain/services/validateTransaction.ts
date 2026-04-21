/**
 * LAYER: Domain — Service (pure validator)
 *
 * `validateTransaction` inspects a raw, unknown payload (as received from
 * the HTTP layer) and returns a well-typed, validated input object ready
 * to be consumed by a use case.
 *
 * It throws a TransactionValidationError on the first problem it finds,
 * including the offending `field` name so the interfaces layer can return
 * a structured { error, field } response.
 *
 * This function is intentionally pure:
 *  - no I/O
 *  - no randomness
 *  - no knowledge of HTTP, DB, or framework
 */

import {
  SUPPORTED_CURRENCIES,
  type Currency,
  type TransactionType,
} from '../entities/TransactionEntity';
import { TransactionValidationError } from '../exceptions/TransactionValidationError';

export interface ValidatedTransactionInput {
  amount: number;
  currency: Currency;
  type: TransactionType;
  description?: string;
}

const TRANSACTION_TYPES: readonly TransactionType[] = ['credit', 'debit'] as const;
const MAX_DESCRIPTION_LENGTH = 500;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validateTransaction(input: unknown): ValidatedTransactionInput {
  if (!isRecord(input)) {
    throw new TransactionValidationError('Request body must be a JSON object.');
  }

  // ── amount ──────────────────────────────────────────────────────────────
  if (!('amount' in input) || input.amount === undefined || input.amount === null) {
    throw new TransactionValidationError('Field "amount" is required.', 'amount');
  }
  if (typeof input.amount !== 'number' || !Number.isFinite(input.amount)) {
    throw new TransactionValidationError(
      'Field "amount" must be a finite number.',
      'amount',
    );
  }
  if (input.amount === 0) {
    throw new TransactionValidationError('Field "amount" must not be zero.', 'amount');
  }

  // ── currency ────────────────────────────────────────────────────────────
  if (!('currency' in input) || input.currency === undefined || input.currency === null) {
    throw new TransactionValidationError('Field "currency" is required.', 'currency');
  }
  if (typeof input.currency !== 'string') {
    throw new TransactionValidationError(
      'Field "currency" must be a string.',
      'currency',
    );
  }
  const currencyUpper = input.currency.toUpperCase();
  if (!(SUPPORTED_CURRENCIES as readonly string[]).includes(currencyUpper)) {
    throw new TransactionValidationError(
      `Field "currency" must be one of: ${SUPPORTED_CURRENCIES.join(', ')}.`,
      'currency',
    );
  }

  // ── type ────────────────────────────────────────────────────────────────
  if (!('type' in input) || input.type === undefined || input.type === null) {
    throw new TransactionValidationError('Field "type" is required.', 'type');
  }
  if (
    typeof input.type !== 'string' ||
    !(TRANSACTION_TYPES as readonly string[]).includes(input.type)
  ) {
    throw new TransactionValidationError(
      `Field "type" must be one of: ${TRANSACTION_TYPES.join(', ')}.`,
      'type',
    );
  }

  // ── description (optional) ──────────────────────────────────────────────
  let description: string | undefined;
  if ('description' in input && input.description !== undefined && input.description !== null) {
    if (typeof input.description !== 'string') {
      throw new TransactionValidationError(
        'Field "description" must be a string.',
        'description',
      );
    }
    if (input.description.length > MAX_DESCRIPTION_LENGTH) {
      throw new TransactionValidationError(
        `Field "description" must not exceed ${MAX_DESCRIPTION_LENGTH} characters.`,
        'description',
      );
    }
    description = input.description;
  }

  return {
    amount: input.amount,
    currency: currencyUpper as Currency,
    type: input.type as TransactionType,
    description,
  };
}
