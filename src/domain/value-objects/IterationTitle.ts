/**
 * LAYER: Domain — Value Object
 *
 * IterationTitle ensures that titles are always non-empty, stripped of
 * leading/trailing whitespace, and within an acceptable character limit.
 */

import { DomainValidationError } from '../exceptions/DomainValidationError';

const MIN_LENGTH = 3;
const MAX_LENGTH = 120;

export class IterationTitle {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  static from(raw: string): IterationTitle {
    const trimmed = raw.trim();
    if (trimmed.length < MIN_LENGTH) {
      throw new DomainValidationError(
        `IterationTitle must be at least ${MIN_LENGTH} characters long.`,
      );
    }
    if (trimmed.length > MAX_LENGTH) {
      throw new DomainValidationError(
        `IterationTitle must not exceed ${MAX_LENGTH} characters.`,
      );
    }
    return new IterationTitle(trimmed);
  }

  get value(): string {
    return this._value;
  }

  equals(other: IterationTitle): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
