/**
 * LAYER: Interfaces — Route Handler Tests
 *
 * Exercises the real POST /api/transactions handler end-to-end (validator
 * → use case → in-memory repository) by invoking it with a constructed
 * NextRequest, similar in spirit to supertest but without pulling in an
 * extra dependency.
 *
 * Verifies the HTTP contract:
 *   201 → { transaction: <stored> }
 *   400 → { error: <message>, field?: <field_name> }
 *   500 → { error: "Internal error" }
 */

import { NextRequest } from 'next/server';

import { CreateTransactionUseCase } from '@/application/index';
import type { TransactionDto } from '@/application/index';

import { POST } from '../../app/api/transactions/route';
import * as container from '../container';

/** Shape of a successful 201 response body. */
type SuccessBody = { transaction: TransactionDto };

/** Shape of an error response body (both 400 and 500). */
type ErrorBody = { error: string; field?: string };

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Helper: build a NextRequest that carries a JSON body. */
function makeRequest(
  body: unknown,
  { rawBody }: { rawBody?: string } = {},
): NextRequest {
  return new NextRequest('http://localhost/api/transactions', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: rawBody !== undefined ? rawBody : JSON.stringify(body),
  });
}

async function readSuccess(res: Response): Promise<SuccessBody> {
  return (await res.json()) as SuccessBody;
}

async function readError(res: Response): Promise<ErrorBody> {
  return (await res.json()) as ErrorBody;
}

describe('POST /api/transactions', () => {
  it('returns 201 and { transaction } on a valid payload', async () => {
    const res = await POST(
      makeRequest({
        amount: 42.5,
        currency: 'USD',
        type: 'credit',
        description: 'Lunch',
      }),
    );

    expect(res.status).toBe(201);
    const json = await readSuccess(res);
    expect(json.transaction).toMatchObject({
      amount: 42.5,
      currency: 'USD',
      type: 'credit',
      description: 'Lunch',
    });
    // UUID was assigned
    expect(typeof json.transaction.id).toBe('string');
    expect(json.transaction.id).toMatch(UUID_REGEX);
    expect(typeof json.transaction.createdAt).toBe('string');
  });

  it('assigns a unique UUID per request', async () => {
    const r1 = await POST(makeRequest({ amount: 1, currency: 'USD', type: 'credit' }));
    const r2 = await POST(makeRequest({ amount: 2, currency: 'USD', type: 'debit' }));
    const j1 = await readSuccess(r1);
    const j2 = await readSuccess(r2);
    expect(j1.transaction.id).not.toBe(j2.transaction.id);
  });

  it('returns 400 with field="amount" when amount is missing', async () => {
    const res = await POST(makeRequest({ currency: 'USD', type: 'credit' }));

    expect(res.status).toBe(400);
    const json = await readError(res);
    expect(json.field).toBe('amount');
    expect(typeof json.error).toBe('string');
  });

  it('returns 400 with field="currency" on invalid currency', async () => {
    const res = await POST(
      makeRequest({ amount: 10, currency: 'XYZ', type: 'credit' }),
    );

    expect(res.status).toBe(400);
    const json = await readError(res);
    expect(json.field).toBe('currency');
  });

  it('returns 400 with field="amount" on invalid amount', async () => {
    const res = await POST(
      makeRequest({ amount: 'not-a-number', currency: 'USD', type: 'credit' }),
    );

    expect(res.status).toBe(400);
    const json = await readError(res);
    expect(json.field).toBe('amount');
  });

  it('returns 400 with field="amount" when amount is zero', async () => {
    const res = await POST(
      makeRequest({ amount: 0, currency: 'USD', type: 'credit' }),
    );

    expect(res.status).toBe(400);
    const json = await readError(res);
    expect(json.field).toBe('amount');
  });

  it('returns 400 when the body is malformed JSON', async () => {
    const res = await POST(makeRequest(undefined, { rawBody: '{not json' }));
    expect(res.status).toBe(400);
    const json = await readError(res);
    expect(typeof json.error).toBe('string');
  });

  it('returns 500 with { error: "Internal error" } on unexpected errors', async () => {
    // Stub the use case factory to return one whose repository throws unexpectedly.
    const spy = jest
      .spyOn(container, 'makeCreateTransactionUseCase')
      .mockReturnValue(
        new CreateTransactionUseCase(
          {
            save: (): Promise<never> => Promise.reject(new Error('db exploded')),
            findAll: (): Promise<never[]> => Promise.resolve([]),
            findById: (): Promise<null> => Promise.resolve(null),
          },
          { generate: (): string => '550e8400-e29b-41d4-a716-446655440000' },
        ),
      );

    // Silence expected console.error noise for this test only.
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    try {
      const res = await POST(
        makeRequest({ amount: 1, currency: 'USD', type: 'credit' }),
      );

      expect(res.status).toBe(500);
      const json = await readError(res);
      expect(json).toEqual({ error: 'Internal error' });
    } finally {
      spy.mockRestore();
      errSpy.mockRestore();
    }
  });
});
