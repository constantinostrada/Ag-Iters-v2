/**
 * LAYER: Interfaces — Route Handler (Next.js App Router)
 *
 * /api/iterations/[id]
 *
 *   GET    → fetch a single iteration by id
 *   PATCH  → update title and/or description
 *   DELETE → remove an iteration
 */

import type { NextRequest } from 'next/server';

import type { UpdateIterationDto } from '@/application/dtos/UpdateIterationDto';
import {
  makeDeleteIterationUseCase,
  makeGetIterationUseCase,
  makeUpdateIterationUseCase,
} from '@/interfaces/container';
import { handleRouteError } from '@/interfaces/http/helpers/errorHandler';
import { jsonOk } from '@/interfaces/http/helpers/apiResponse';

interface RouteContext {
  params: { id: string };
}

// ── GET /api/iterations/[id] ──────────────────────────────────────────────
export async function GET(_req: NextRequest, { params }: RouteContext) {
  try {
    const useCase = makeGetIterationUseCase();
    const iteration = await useCase.execute({ id: params.id });
    return jsonOk(iteration);
  } catch (error) {
    return handleRouteError(error);
  }
}

// ── PATCH /api/iterations/[id] ────────────────────────────────────────────
export async function PATCH(req: NextRequest, { params }: RouteContext) {
  try {
    const body = (await req.json()) as Partial<UpdateIterationDto>;

    const dto: UpdateIterationDto = {
      id: params.id,
      ...(typeof body.title === 'string' && { title: body.title }),
      ...(typeof body.description === 'string' && { description: body.description }),
    };

    const useCase = makeUpdateIterationUseCase();
    const updated = await useCase.execute(dto);
    return jsonOk(updated);
  } catch (error) {
    return handleRouteError(error);
  }
}

// ── DELETE /api/iterations/[id] ───────────────────────────────────────────
export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  try {
    const useCase = makeDeleteIterationUseCase();
    await useCase.execute({ id: params.id });
    return jsonOk({ message: `Iteration ${params.id} deleted.` });
  } catch (error) {
    return handleRouteError(error);
  }
}
