/**
 * LAYER: Application — Unit Tests
 *
 * Exercises GetMonthlySummaryUseCase against an in-memory repository
 * populated with deterministic, hand-crafted transaction fixtures.
 */

import { GetMonthlySummaryUseCase } from '../use-cases/GetMonthlySummaryUseCase';

import { DomainValidationError } from '@/domain/exceptions/DomainValidationError';
import {
  TransactionAmount,
  TransactionCategory,
  TransactionEntity,
  TransactionId,
  TransactionType,
} from '@/domain/index';
import { InMemoryTransactionRepository } from '@/infrastructure/repositories/InMemoryTransactionRepository';

// Valid UUID v4-ish strings; the pool is small but sufficient for tests.
const UUIDS = [
  '550e8400-e29b-41d4-a716-446655440001',
  '550e8400-e29b-41d4-a716-446655440002',
  '550e8400-e29b-41d4-a716-446655440003',
  '550e8400-e29b-41d4-a716-446655440004',
  '550e8400-e29b-41d4-a716-446655440005',
  '550e8400-e29b-41d4-a716-446655440006',
];

interface TxFixture {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  category: string;
  occurredAt: Date;
}

const makeTx = (f: TxFixture): TransactionEntity =>
  TransactionEntity.create({
    id: TransactionId.from(f.id),
    type: TransactionType.from(f.type),
    amount: TransactionAmount.from(f.amount),
    category: TransactionCategory.from(f.category),
    occurredAt: f.occurredAt,
  });

const makeUseCase = () => {
  const repo = new InMemoryTransactionRepository();
  const useCase = new GetMonthlySummaryUseCase(repo);
  return { repo, useCase };
};

describe('GetMonthlySummaryUseCase', () => {
  describe('month with transactions of both types', () => {
    it('aggregates income, expense, net and by_category totals', async () => {
      const { repo, useCase } = makeUseCase();

      await repo.save(
        makeTx({
          id: UUIDS[0],
          type: 'INCOME',
          amount: 1000,
          category: 'salary',
          occurredAt: new Date(Date.UTC(2025, 2, 1)), // Mar 1 2025
        }),
      );
      await repo.save(
        makeTx({
          id: UUIDS[1],
          type: 'INCOME',
          amount: 250.5,
          category: 'salary',
          occurredAt: new Date(Date.UTC(2025, 2, 15)),
        }),
      );
      await repo.save(
        makeTx({
          id: UUIDS[2],
          type: 'EXPENSE',
          amount: 75.25,
          category: 'groceries',
          occurredAt: new Date(Date.UTC(2025, 2, 10)),
        }),
      );
      await repo.save(
        makeTx({
          id: UUIDS[3],
          type: 'EXPENSE',
          amount: 24.75,
          category: 'groceries',
          occurredAt: new Date(Date.UTC(2025, 2, 20)),
        }),
      );
      await repo.save(
        makeTx({
          id: UUIDS[4],
          type: 'EXPENSE',
          amount: 50,
          category: 'transport',
          occurredAt: new Date(Date.UTC(2025, 2, 22)),
        }),
      );

      // A transaction in a DIFFERENT month — must NOT appear in the summary.
      await repo.save(
        makeTx({
          id: UUIDS[5],
          type: 'INCOME',
          amount: 9999,
          category: 'salary',
          occurredAt: new Date(Date.UTC(2025, 3, 1)), // Apr 2025
        }),
      );

      const result = await useCase.execute({ month: '2025-03' });

      expect(result.month).toBe('2025-03');
      expect(result.income_total).toBe(1250.5);
      expect(result.expense_total).toBe(150);
      expect(result.net).toBe(1100.5);
      expect(result.by_category).toEqual({
        salary: { count: 2, total: 1250.5 },
        groceries: { count: 2, total: 100 },
        transport: { count: 1, total: 50 },
      });
    });

    it('rounds all numeric fields to 2 decimals even with fp-drifting inputs', async () => {
      const { repo, useCase } = makeUseCase();

      await repo.save(
        makeTx({
          id: UUIDS[0],
          type: 'INCOME',
          amount: 0.1,
          category: 'tips',
          occurredAt: new Date(Date.UTC(2025, 0, 5)),
        }),
      );
      await repo.save(
        makeTx({
          id: UUIDS[1],
          type: 'INCOME',
          amount: 0.2,
          category: 'tips',
          occurredAt: new Date(Date.UTC(2025, 0, 6)),
        }),
      );
      await repo.save(
        makeTx({
          id: UUIDS[2],
          type: 'EXPENSE',
          amount: 0.15,
          category: 'snacks',
          occurredAt: new Date(Date.UTC(2025, 0, 7)),
        }),
      );

      const result = await useCase.execute({ month: '2025-01' });

      // 0.1 + 0.2 = 0.30000000000000004 → must be 0.3
      expect(result.income_total).toBe(0.3);
      expect(result.expense_total).toBe(0.15);
      expect(result.net).toBe(0.15);
      expect(result.by_category.tips.total).toBe(0.3);
      expect(result.by_category.snacks.total).toBe(0.15);
    });
  });

  describe('invalid month format', () => {
    it('throws DomainValidationError for a malformed month string', async () => {
      const { useCase } = makeUseCase();
      await expect(useCase.execute({ month: '2025/03' })).rejects.toThrow(
        DomainValidationError,
      );
    });

    it('throws DomainValidationError for an out-of-range month number', async () => {
      const { useCase } = makeUseCase();
      await expect(useCase.execute({ month: '2025-13' })).rejects.toThrow(
        DomainValidationError,
      );
    });

    it('throws DomainValidationError for an empty string', async () => {
      const { useCase } = makeUseCase();
      await expect(useCase.execute({ month: '' })).rejects.toThrow(
        DomainValidationError,
      );
    });
  });

  describe('empty month', () => {
    it('returns zeros and an empty by_category map (not a 404-style error)', async () => {
      const { useCase } = makeUseCase();

      const result = await useCase.execute({ month: '2030-07' });

      expect(result).toEqual({
        month: '2030-07',
        income_total: 0,
        expense_total: 0,
        net: 0,
        by_category: {},
      });
    });

    it('still returns zeros when the repository has transactions in other months only', async () => {
      const { repo, useCase } = makeUseCase();

      await repo.save(
        makeTx({
          id: UUIDS[0],
          type: 'INCOME',
          amount: 500,
          category: 'salary',
          occurredAt: new Date(Date.UTC(2024, 11, 1)), // Dec 2024
        }),
      );

      const result = await useCase.execute({ month: '2025-01' });

      expect(result.income_total).toBe(0);
      expect(result.expense_total).toBe(0);
      expect(result.net).toBe(0);
      expect(result.by_category).toEqual({});
    });
  });
});
