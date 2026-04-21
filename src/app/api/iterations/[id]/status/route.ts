/**
 * LAYER: Interfaces — Route Handler (Next.js App Router)
 *
 * /api/iterations/[id]/status
 *
 *   POST → transition an iteration's lifecycle status
 *          Body: { "action": "start" | "complete" | "cancel" }
 */

import type { NextRequest } from 'next/server';

import type { TransitionAction } from '@/application/use-cases/AdvanceIterationStatusUseCase';
import { makeAdvanceIterationStatusUseCase } from '@/interfaces/container';
import { handleRouteError } from '@/interfaces/http/helpers/errorHandler';
import { jsonOk, jsonError } from '@/interfaces/http/helpers/apiResponse';

interface RouteContext {
  params: { id: string };
}

const VALID_ACTIONS: TransitionAction[] = ['start', 'complete', 'cancel'];

export async function POST(req: NextRequest, { params }: RouteContext) {
  try {
    const body = (await req.json()) as { action?: string };

    if (!body.action || !VALID_ACTIONS.includes(body.action as TransitionAction)) {
      return jsonError(
        `Field "action" must be one of: ${VALID_ACTIONS.join(', ')}.`,
        400,
      );
    }

    const useCase = makeAdvanceIterationStatusUseCase();
    const updated = await useCase.execute({
      id: params.id,
      action: body.action as TransitionAction,
    });

    return jsonOk(updated);
  } catch (error) {
    return handleRouteError(error);
  }
}
