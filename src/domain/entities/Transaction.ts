/**
 * LAYER: Domain — Entity / Validator
 *
 * Transaction represents a single monetary movement (income or expense).
 * It is modelled as a plain interface plus a `validateTransaction` guard
 * that narrows an `unknown` input to a well-formed `Transaction`.
 *
 * Invariants enforced here:
 *   - id            non-empty string
 *   - amount        finite number, not zero, at most 2 decimal places
 *   - currency      3-letter uppercase ISO-4217-like code
 *   - category      non-empty string, max 50 chars
 *   - description   optional string
 *   - occurred_at   valid ISO-8601 datetime string
 *   - type          "income" | "expense"
 */

import { ValidationError } from '../exceptions/ValidationError';

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  amount: number;
  currency: string;
  category: string;
  description?: string;
  occurred_at: string;
  type: TransactionType;
}

const CATEGORY_MAX_LENGTH = 50;
const CURRENCY_PATTERN = /^[A-Z]{3}$/;
// ISO-8601 datetime: YYYY-MM-DDTHH:mm:ss(.sss)?(Z|±HH:mm)
const ISO_DATETIME_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasAtMostTwoDecimals(n: number): boolean {
  // Avoid floating-point pitfalls by inspecting the decimal representation.
  // Works for integers, "1.2", "1.23", scientific notation is normalised by Number#toString.
  const str = n.toString();
  const dotIndex = str.indexOf('.');
  if (dotIndex === -1) return true;
  // Reject scientific-notation values that slipped through (e.g. 1e-7 → "1e-7")
  if (str.includes('e') || str.includes('E')) return false;
  return str.length - dotIndex - 1 <= 2;
}

export function validateTransaction(input: unknown): Transaction {
  if (!isRecord(input)) {
    throw new ValidationError('root', 'Transaction must be an object.');
  }

  // ── id ─────────────────────────────────────────────────────────────────
  const { id } = input;
  if (typeof id !== 'string') {
    throw new ValidationError('id', 'must be a string.');
  }
  if (id.trim().length === 0) {
    throw new ValidationError('id', 'must be a non-empty string.');
  }

  // ── amount ─────────────────────────────────────────────────────────────
  const { amount } = input;
  if (typeof amount !== 'number') {
    throw new ValidationError('amount', 'must be a number.');
  }
  if (!Number.isFinite(amount)) {
    throw new ValidationError('amount', 'must be a finite number.');
  }
  if (amount === 0) {
    throw new ValidationError('amount', 'must not be zero.');
  }
  if (!hasAtMostTwoDecimals(amount)) {
    throw new ValidationError('amount', 'must have at most 2 decimal places.');
  }

  // ── currency ───────────────────────────────────────────────────────────
  const { currency } = input;
  if (typeof currency !== 'string') {
    throw new ValidationError('currency', 'must be a string.');
  }
  if (!CURRENCY_PATTERN.test(currency)) {
    throw new ValidationError(
      'currency',
      'must be a 3-letter uppercase ISO code (e.g. "USD").',
    );
  }

  // ── category ───────────────────────────────────────────────────────────
  const { category } = input;
  if (typeof category !== 'string') {
    throw new ValidationError('category', 'must be a string.');
  }
  if (category.trim().length === 0) {
    throw new ValidationError('category', 'must be a non-empty string.');
  }
  if (category.length > CATEGORY_MAX_LENGTH) {
    throw new ValidationError(
      'category',
      `must not exceed ${CATEGORY_MAX_LENGTH} characters.`,
    );
  }

  // ── description (optional) ─────────────────────────────────────────────
  const { description } = input;
  if (description !== undefined && typeof description !== 'string') {
    throw new ValidationError('description', 'must be a string when provided.');
  }

  // ── occurred_at ────────────────────────────────────────────────────────
  const occurredAt = input.occurred_at;
  if (typeof occurredAt !== 'string') {
    throw new ValidationError('occurred_at', 'must be a string.');
  }
  if (!ISO_DATETIME_PATTERN.test(occurredAt)) {
    throw new ValidationError(
      'occurred_at',
      'must be a valid ISO-8601 datetime string.',
    );
  }
  const parsed = new Date(occurredAt);
  if (Number.isNaN(parsed.getTime())) {
    throw new ValidationError(
      'occurred_at',
      'must be a valid ISO-8601 datetime string.',
    );
  }

  // ── type ───────────────────────────────────────────────────────────────
  const { type } = input;
  if (type !== 'income' && type !== 'expense') {
    throw new ValidationError('type', 'must be either "income" or "expense".');
  }

  const result: Transaction = {
    id,
    amount,
    currency,
    category,
    occurred_at: occurredAt,
    type,
  };
  if (description !== undefined) {
    result.description = description;
  }
  return result;
}
