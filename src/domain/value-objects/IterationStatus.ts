/**
 * LAYER: Domain — Value Object
 *
 * IterationStatus is an enumerated value object that constrains the
 * lifecycle states an iteration may occupy.
 *
 * Using a value object (rather than a plain TypeScript enum) lets the
 * domain enforce transitions through entity methods while keeping the
 * status itself immutable.
 */

import { DomainValidationError } from '../exceptions/DomainValidationError';

export type IterationStatusValue = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

const VALID_VALUES: ReadonlySet<string> = new Set<IterationStatusValue>([
  'PENDING',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
]);

export class IterationStatus {
  // ── Well-known instances ──────────────────────────────────────────────────
  static readonly PENDING = new IterationStatus('PENDING');
  static readonly IN_PROGRESS = new IterationStatus('IN_PROGRESS');
  static readonly COMPLETED = new IterationStatus('COMPLETED');
  static readonly CANCELLED = new IterationStatus('CANCELLED');

  private readonly _value: IterationStatusValue;

  private constructor(value: IterationStatusValue) {
    this._value = value;
  }

  static from(raw: string): IterationStatus {
    if (!VALID_VALUES.has(raw)) {
      throw new DomainValidationError(
        `"${raw}" is not a valid IterationStatus. Allowed values: ${[...VALID_VALUES].join(', ')}.`,
      );
    }
    return new IterationStatus(raw as IterationStatusValue);
  }

  get value(): IterationStatusValue {
    return this._value;
  }

  equals(other: IterationStatus): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
