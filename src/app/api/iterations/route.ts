/**
 * LAYER: Interfaces — Route Handler (Next.js App Router)
 *
 * /api/iterations
 *
 *   GET  → list all iterations (optional ?status= filter)
 *   POST → create a new iteration
 *
 * Controllers are intentionally thin:
 *   1. Parse / validate input shape (NOT business rules)
 *   2. Call the appropriate use case
 *   3. Serialise the DTO into an HTTP response
 */

import type { NextRequest } from 'next/server';

import type { CreateIterationDto } from '@/application/dtos/CreateIterationDto';
import type { IterationStatusValue } from '@/domain/value-objects/IterationStatus';
import {
  makeCreateIterationUseCase,
  makeListIterationsUseCase,
} from '@/interfaces/container';
import { handleRouteError } from '@/interfaces/http/helpers/errorHandler';
import { jsonOk } from '@/interfaces/http/helpers/apiResponse';

// ── GET /api/iterations ───────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const status = searchParams.get('status') as IterationStatusValue | null;

    const useCase = makeListIterationsUseCase();
    const iterations = await useCase.execute(
      status ? { filterByStatus: status } : {},
    );

    return jsonOk(iterations);
  } catch (error) {
    return handleRouteError(error);
  }
}

// ── POST /api/iterations ──────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<CreateIterationDto>;

    // Interface-layer schema validation — not a business rule
    if (!body.title || typeof body.title !== 'string') {
      return handleRouteError(new Error('Field "title" is required and must be a string.'));
    }

    const dto: CreateIterationDto = {
      title: body.title,
      description: typeof body.description === 'string' ? body.description : '',
    };

    const useCase = makeCreateIterationUseCase();
    const created = await useCase.execute(dto);

    return jsonOk(created, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
