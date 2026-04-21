/**
 * LAYER: Application — Use Case
 *
 * GetMonthlySummaryUseCase computes an aggregated monthly report from the
 * transactions that occurred within a given calendar month.
 *
 *   - income_total   = sum of amounts of INCOME transactions
 *   - expense_total  = sum of amounts of EXPENSE transactions
 *   - net            = income_total − expense_total
 *   - by_category    = per-category { count, total }
 *
 * All numeric values are rounded to two decimal places to avoid
 * floating-point noise (e.g. 0.1 + 0.2).
 *
 * The empty-month case is explicitly NOT an error: the use case returns a
 * well-formed summary with zeros and an empty `by_category` map.
 */

import type {
  CategoryBreakdown,
  MonthlySummaryDto,
} from '../dtos/MonthlySummaryDto';

import { MonthPeriod, type ITransactionRepository } from '@/domain/index';

export interface GetMonthlySummaryInput {
  month: string; // raw YYYY-MM string — validated inside the use case
}

/** Round a number to 2 decimal places, returning a plain number. */
function round2(value: number): number {
  // Scale-and-round guards against common fp drift; final Number() drops any
  // negative-zero artefacts coming from sums of zero-only categories.
  return Number((Math.round(value * 100) / 100).toFixed(2));
}

export class GetMonthlySummaryUseCase {
  constructor(private readonly transactionRepository: ITransactionRepository) {}

  async execute(input: GetMonthlySummaryInput): Promise<MonthlySummaryDto> {
    // Construct the value object first — this enforces the YYYY-MM invariant.
    const month = MonthPeriod.from(input.month);

    const transactions = await this.transactionRepository.findByMonth(month);

    let incomeTotal = 0;
    let expenseTotal = 0;
    const byCategory: Record<string, CategoryBreakdown> = {};

    for (const tx of transactions) {
      const amount = tx.amount.value;

      if (tx.type.isIncome()) {
        incomeTotal += amount;
      } else {
        expenseTotal += amount;
      }

      const key = tx.category.value;
      const bucket = byCategory[key] ?? { count: 0, total: 0 };
      bucket.count += 1;
      bucket.total += amount;
      byCategory[key] = bucket;
    }

    // Round every numeric field for presentation.
    const roundedByCategory: Record<string, CategoryBreakdown> = {};
    for (const [key, bucket] of Object.entries(byCategory)) {
      roundedByCategory[key] = {
        count: bucket.count,
        total: round2(bucket.total),
      };
    }

    const income = round2(incomeTotal);
    const expense = round2(expenseTotal);

    return {
      month: month.value,
      income_total: income,
      expense_total: expense,
      net: round2(income - expense),
      by_category: roundedByCategory,
    };
  }
}
