/**
 * LAYER: Interfaces — Route Handler (Next.js App Router)
 *
 * /api/transactions
 *
 *   POST → create a new transaction
 *
 * Controller responsibilities (thin):
 *   1. Parse the JSON body (framework concern).
 *   2. Delegate to the use case — which runs domain-layer validation,
 *      assigns a UUID, and stores the transaction.
 *   3. Map domain/application errors to HTTP responses using the
 *      response contract defined for this endpoint:
 *        201 → { transaction: <stored> }
 *        400 → { error: <message>, field?: <field_name> }  (validation)
 *        500 → { error: "Internal error" }                  (unexpected)
 */

import { NextResponse, type NextRequest } from 'next/server';

import { TransactionValidationError } from '@/domain/index';
import { makeCreateTransactionUseCase } from '@/interfaces/container';

export async function POST(req: NextRequest): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    // Malformed JSON is a client error — treat as a validation failure.
    return NextResponse.json(
      { error: 'Request body must be valid JSON.' },
      { status: 400 },
    );
  }

  try {
    const useCase = makeCreateTransactionUseCase();
    const transaction = await useCase.execute(body);

    return NextResponse.json({ transaction }, { status: 201 });
  } catch (error) {
    if (error instanceof TransactionValidationError) {
      const payload: { error: string; field?: string } = { error: error.message };
      if (error.field) {
        payload.field = error.field;
      }
      return NextResponse.json(payload, { status: 400 });
    }

    console.error('[POST /api/transactions] Unexpected error', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
