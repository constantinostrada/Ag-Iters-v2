/**
 * LAYER: Application — DTO
 *
 * MonthlySummaryDto is the outward-facing shape returned by the
 * "monthly summary" use case. All numeric fields are already rounded to
 * two decimal places.
 */

export interface CategoryBreakdown {
  count: number;
  total: number;
}

export interface MonthlySummaryDto {
  month: string;
  income_total: number;
  expense_total: number;
  net: number;
  by_category: Record<string, CategoryBreakdown>;
}
