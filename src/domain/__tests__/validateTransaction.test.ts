/**
 * LAYER: Domain — Unit Tests
 *
 * Pure tests for `validateTransaction`. No mocks — this function has no
 * collaborators.
 */

import { TransactionValidationError } from '../exceptions/TransactionValidationError';
import { validateTransaction } from '../services/validateTransaction';

const validInput = {
  amount: 100,
  currency: 'USD',
  type: 'credit',
};

/**
 * Assert that calling `fn` throws a TransactionValidationError whose `field`
 * equals `expectedField`.
 */
function expectValidationError(fn: () => unknown, expectedField: string): void {
  expect(fn).toThrow(TransactionValidationError);
  try {
    fn();
  } catch (err) {
    expect(err).toBeInstanceOf(TransactionValidationError);
    expect((err as TransactionValidationError).field).toBe(expectedField);
  }
}

describe('validateTransaction', () => {
  it('accepts a minimal valid payload', () => {
    const result = validateTransaction(validInput);
    expect(result.amount).toBe(100);
    expect(result.currency).toBe('USD');
    expect(result.type).toBe('credit');
    expect(result.description).toBeUndefined();
  });

  it('normalises currency to uppercase', () => {
    const result = validateTransaction({ ...validInput, currency: 'usd' });
    expect(result.currency).toBe('USD');
  });

  it('accepts a valid optional description', () => {
    const result = validateTransaction({ ...validInput, description: 'Coffee' });
    expect(result.description).toBe('Coffee');
  });

  it('rejects a non-object body', () => {
    expect(() => validateTransaction('not an object')).toThrow(
      TransactionValidationError,
    );
    expect(() => validateTransaction(null)).toThrow(TransactionValidationError);
    expect(() => validateTransaction([])).toThrow(TransactionValidationError);
  });

  describe('amount', () => {
    it('rejects missing amount', () => {
      expectValidationError(
        () => validateTransaction({ currency: 'USD', type: 'credit' }),
        'amount',
      );
    });

    it('rejects non-numeric amount', () => {
      expectValidationError(
        () => validateTransaction({ ...validInput, amount: '100' }),
        'amount',
      );
    });

    it('rejects NaN amount', () => {
      expect(() => validateTransaction({ ...validInput, amount: NaN })).toThrow(
        TransactionValidationError,
      );
    });

    it('rejects zero amount', () => {
      expect(() => validateTransaction({ ...validInput, amount: 0 })).toThrow(
        TransactionValidationError,
      );
    });

    it('accepts negative amounts', () => {
      const result = validateTransaction({ ...validInput, amount: -50 });
      expect(result.amount).toBe(-50);
    });
  });

  describe('currency', () => {
    it('rejects missing currency', () => {
      expectValidationError(
        () => validateTransaction({ amount: 100, type: 'credit' }),
        'currency',
      );
    });

    it('rejects unsupported currency', () => {
      expectValidationError(
        () => validateTransaction({ ...validInput, currency: 'XYZ' }),
        'currency',
      );
    });

    it('rejects non-string currency', () => {
      expect(() =>
        validateTransaction({ ...validInput, currency: 123 }),
      ).toThrow(TransactionValidationError);
    });
  });

  describe('type', () => {
    it('rejects missing type', () => {
      expectValidationError(
        () => validateTransaction({ amount: 100, currency: 'USD' }),
        'type',
      );
    });

    it('rejects unknown type', () => {
      expectValidationError(
        () => validateTransaction({ ...validInput, type: 'transfer' }),
        'type',
      );
    });

    it('accepts debit', () => {
      const result = validateTransaction({ ...validInput, type: 'debit' });
      expect(result.type).toBe('debit');
    });
  });

  describe('description', () => {
    it('rejects non-string description', () => {
      expect(() =>
        validateTransaction({ ...validInput, description: 42 }),
      ).toThrow(TransactionValidationError);
    });

    it('rejects description exceeding 500 chars', () => {
      expect(() =>
        validateTransaction({ ...validInput, description: 'x'.repeat(501) }),
      ).toThrow(TransactionValidationError);
    });
  });
});
