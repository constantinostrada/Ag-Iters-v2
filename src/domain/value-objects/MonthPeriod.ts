/**
 * LAYER: Domain — Value Object
 *
 * MonthPeriod represents a calendar month in the form `YYYY-MM`.
 * It enforces format validity and exposes convenient range helpers.
 */

import { DomainValidationError } from '../exceptions/DomainValidationError';

const MONTH_REGEX = /^(\d{4})-(0[1-9]|1[0-2])$/;

export class MonthPeriod {
  private readonly _value: string;
  private readonly _year: number;
  private readonly _month: number; // 1-12

  private constructor(value: string, year: number, month: number) {
    this._value = value;
    this._year = year;
    this._month = month;
  }

  /**
   * Validate and construct a MonthPeriod from a raw string.
   * @throws DomainValidationError when the format is not YYYY-MM.
   */
  static from(raw: string): MonthPeriod {
    if (typeof raw !== 'string') {
      throw new DomainValidationError(
        `Invalid month: expected a string in YYYY-MM format.`,
      );
    }
    const match = MONTH_REGEX.exec(raw);
    if (!match) {
      throw new DomainValidationError(
        `Invalid month: "${raw}" is not in YYYY-MM format.`,
      );
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    return new MonthPeriod(raw, year, month);
  }

  /** Non-throwing check for use in interface-layer validation. */
  static isValid(raw: unknown): raw is string {
    return typeof raw === 'string' && MONTH_REGEX.test(raw);
  }

  get value(): string {
    return this._value;
  }

  get year(): number {
    return this._year;
  }

  /** Month number in the range 1-12. */
  get month(): number {
    return this._month;
  }

  /** Returns true if the given date falls within this month (UTC). */
  contains(date: Date): boolean {
    return date.getUTCFullYear() === this._year && date.getUTCMonth() + 1 === this._month;
  }

  equals(other: MonthPeriod): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
