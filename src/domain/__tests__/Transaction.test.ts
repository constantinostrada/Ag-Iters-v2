/**
 * LAYER: Domain — Unit Tests
 *
 * Covers `validateTransaction` against valid, missing-field, wrong-type
 * and edge-case inputs. Pure domain logic — no mocks.
 */

import { validateTransaction } from '../entities/Transaction';
import { ValidationError } from '../exceptions/ValidationError';

const validInput = () => ({
  id: 'tx-1',
  amount: 12.34,
  currency: 'USD',
  category: 'Groceries',
  description: 'Weekly shop',
  occurred_at: '2024-05-01T10:15:30.000Z',
  type: 'expense' as const,
});

describe('validateTransaction', () => {
  describe('valid input', () => {
    it('returns the parsed transaction for a fully-specified object', () => {
      const t = validateTransaction(validInput());
      expect(t).toEqual(validInput());
    });

    it('accepts an omitted description', () => {
      const input: Partial<ReturnType<typeof validInput>> = validInput();
      delete input.description;
      const t = validateTransaction(input);
      expect(t.description).toBeUndefined();
    });

    it('accepts integer amounts', () => {
      const t = validateTransaction({ ...validInput(), amount: 10 });
      expect(t.amount).toBe(10);
    });

    it('accepts negative amounts', () => {
      const t = validateTransaction({ ...validInput(), amount: -5.5 });
      expect(t.amount).toBe(-5.5);
    });

    it('accepts "income" type', () => {
      const t = validateTransaction({ ...validInput(), type: 'income' });
      expect(t.type).toBe('income');
    });
  });

  describe('root', () => {
    it.each([null, undefined, 'string', 42, [], true])(
      'throws when input is %p',
      (val) => {
        expect(() => validateTransaction(val)).toThrow(ValidationError);
      },
    );
  });

  describe('id', () => {
    it('throws when missing', () => {
      const input: Partial<ReturnType<typeof validInput>> = validInput();
      delete input.id;
      expect(() => validateTransaction(input)).toThrow(/id/);
    });

    it('throws when not a string', () => {
      expect(() => validateTransaction({ ...validInput(), id: 123 })).toThrow(
        ValidationError,
      );
    });

    it('throws when empty / whitespace-only', () => {
      expect(() => validateTransaction({ ...validInput(), id: '   ' })).toThrow(
        /id/,
      );
    });
  });

  describe('amount', () => {
    it('throws when missing', () => {
      const input: Partial<ReturnType<typeof validInput>> = validInput();
      delete input.amount;
      expect(() => validateTransaction(input)).toThrow(/amount/);
    });

    it('throws when not a number', () => {
      expect(() =>
        validateTransaction({ ...validInput(), amount: '12.34' }),
      ).toThrow(ValidationError);
    });

    it('throws when zero', () => {
      expect(() => validateTransaction({ ...validInput(), amount: 0 })).toThrow(
        /amount/,
      );
    });

    it('throws when Infinity', () => {
      expect(() =>
        validateTransaction({ ...validInput(), amount: Infinity }),
      ).toThrow(/amount/);
    });

    it('throws when -Infinity', () => {
      expect(() =>
        validateTransaction({ ...validInput(), amount: -Infinity }),
      ).toThrow(/amount/);
    });

    it('throws when NaN', () => {
      expect(() =>
        validateTransaction({ ...validInput(), amount: NaN }),
      ).toThrow(/amount/);
    });

    it('throws when more than 2 decimals', () => {
      expect(() =>
        validateTransaction({ ...validInput(), amount: 1.234 }),
      ).toThrow(/decimal/);
    });

    it('accepts exactly 2 decimals', () => {
      const t = validateTransaction({ ...validInput(), amount: 1.23 });
      expect(t.amount).toBe(1.23);
    });
  });

  describe('currency', () => {
    it('throws when missing', () => {
      const input: Partial<ReturnType<typeof validInput>> = validInput();
      delete input.currency;
      expect(() => validateTransaction(input)).toThrow(/currency/);
    });

    it('throws when not a string', () => {
      expect(() =>
        validateTransaction({ ...validInput(), currency: 840 }),
      ).toThrow(ValidationError);
    });

    it('throws when lowercase ("us")', () => {
      expect(() =>
        validateTransaction({ ...validInput(), currency: 'us' }),
      ).toThrow(/currency/);
    });

    it('throws when lowercase 3-letter ("usd")', () => {
      expect(() =>
        validateTransaction({ ...validInput(), currency: 'usd' }),
      ).toThrow(/currency/);
    });

    it('throws when not 3 letters ("USDD")', () => {
      expect(() =>
        validateTransaction({ ...validInput(), currency: 'USDD' }),
      ).toThrow(/currency/);
    });

    it('throws when contains digits ("US1")', () => {
      expect(() =>
        validateTransaction({ ...validInput(), currency: 'US1' }),
      ).toThrow(/currency/);
    });
  });

  describe('category', () => {
    it('throws when missing', () => {
      const input: Partial<ReturnType<typeof validInput>> = validInput();
      delete input.category;
      expect(() => validateTransaction(input)).toThrow(/category/);
    });

    it('throws when not a string', () => {
      expect(() =>
        validateTransaction({ ...validInput(), category: 5 }),
      ).toThrow(ValidationError);
    });

    it('throws when empty', () => {
      expect(() =>
        validateTransaction({ ...validInput(), category: '' }),
      ).toThrow(/category/);
    });

    it('throws when whitespace-only', () => {
      expect(() =>
        validateTransaction({ ...validInput(), category: '   ' }),
      ).toThrow(/category/);
    });

    it('throws when longer than 50 chars', () => {
      expect(() =>
        validateTransaction({ ...validInput(), category: 'x'.repeat(51) }),
      ).toThrow(/category/);
    });

    it('accepts exactly 50 chars', () => {
      const t = validateTransaction({
        ...validInput(),
        category: 'x'.repeat(50),
      });
      expect(t.category).toHaveLength(50);
    });
  });

  describe('description', () => {
    it('throws when not a string', () => {
      expect(() =>
        validateTransaction({ ...validInput(), description: 42 }),
      ).toThrow(/description/);
    });

    it('allows undefined', () => {
      const t = validateTransaction({
        ...validInput(),
        description: undefined,
      });
      expect(t.description).toBeUndefined();
    });
  });

  describe('occurred_at', () => {
    it('throws when missing', () => {
      const input: Partial<ReturnType<typeof validInput>> = validInput();
      delete input.occurred_at;
      expect(() => validateTransaction(input)).toThrow(/occurred_at/);
    });

    it('throws when not a string', () => {
      expect(() =>
        validateTransaction({ ...validInput(), occurred_at: 1234567890 }),
      ).toThrow(ValidationError);
    });

    it('throws when not ISO format ("2024-05-01")', () => {
      expect(() =>
        validateTransaction({ ...validInput(), occurred_at: '2024-05-01' }),
      ).toThrow(/occurred_at/);
    });

    it('throws when garbage string', () => {
      expect(() =>
        validateTransaction({ ...validInput(), occurred_at: 'not-a-date' }),
      ).toThrow(/occurred_at/);
    });

    it('throws when semantically invalid ("2024-13-40T10:15:30Z")', () => {
      expect(() =>
        validateTransaction({
          ...validInput(),
          occurred_at: '2024-13-40T10:15:30Z',
        }),
      ).toThrow(/occurred_at/);
    });

    it('accepts ISO with Z', () => {
      const t = validateTransaction({
        ...validInput(),
        occurred_at: '2024-05-01T10:15:30Z',
      });
      expect(t.occurred_at).toBe('2024-05-01T10:15:30Z');
    });

    it('accepts ISO with timezone offset', () => {
      const t = validateTransaction({
        ...validInput(),
        occurred_at: '2024-05-01T10:15:30+02:00',
      });
      expect(t.occurred_at).toBe('2024-05-01T10:15:30+02:00');
    });
  });

  describe('type', () => {
    it('throws when missing', () => {
      const input: Partial<ReturnType<typeof validInput>> = validInput();
      delete input.type;
      expect(() => validateTransaction(input)).toThrow(/type/);
    });

    it('throws when not "income"/"expense"', () => {
      expect(() =>
        validateTransaction({ ...validInput(), type: 'transfer' }),
      ).toThrow(/type/);
    });

    it('throws when wrong casing ("Income")', () => {
      expect(() =>
        validateTransaction({ ...validInput(), type: 'Income' }),
      ).toThrow(/type/);
    });
  });

  describe('ValidationError', () => {
    it('carries the offending field name', () => {
      try {
        validateTransaction({ ...validInput(), amount: 0 });
        fail('expected ValidationError');
      } catch (e) {
        expect(e).toBeInstanceOf(ValidationError);
        expect((e as ValidationError).field).toBe('amount');
      }
    });

    it('is an instance of Error', () => {
      const err = new ValidationError('foo', 'bar');
      expect(err).toBeInstanceOf(Error);
      expect(err.name).toBe('ValidationError');
      expect(err.message).toBe('foo: bar');
    });
  });
});
