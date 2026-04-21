/**
 * LAYER: Interfaces — Route Handler (Next.js App Router)
 *
 * /api/transactions/summary
 *
 *   GET ?month=YYYY-MM → monthly summary of transactions
 *
 * Validation split:
 *   - Interface layer: the presence and format of the `month` query param
 *     is a request-shape concern → 400 Bad Request.
 *   - Domain layer: any deeper invariant violations would surface as
 *     DomainValidationError → 422 via the shared error handler.
 */

import type { NextRequest } from 'next/server';

import { MonthPeriod } from '@/domain/index';
import { makeGetMonthlySummaryUseCase } from '@/interfaces/container';
import { jsonError, jsonOk } from '@/interfaces/http/helpers/apiResponse';
import { handleRouteError } from '@/interfaces/http/helpers/errorHandler';

// ── GET /api/transactions/summary?month=YYYY-MM ──────────────────────────
export async function GET(req: NextRequest) {
  try {
    const monthParam = req.nextUrl.searchParams.get('month');

    if (!monthParam) {
      return jsonError(
        'Query parameter "month" is required (format: YYYY-MM).',
        400,
      );
    }

    if (!MonthPeriod.isValid(monthParam)) {
      return jsonError(
        `Query parameter "month" must be in YYYY-MM format (received "${monthParam}").`,
        400,
      );
    }

    const useCase = makeGetMonthlySummaryUseCase();
    const summary = await useCase.execute({ month: monthParam });

    return jsonOk(summary);
  } catch (error) {
    return handleRouteError(error);
  }
}
