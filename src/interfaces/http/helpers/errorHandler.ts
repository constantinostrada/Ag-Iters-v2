/**
 * LAYER: Interfaces — Error Handler
 *
 * Converts domain and application exceptions into appropriate HTTP responses.
 * HTTP status codes are decided here — not in use cases or the domain.
 */

import { NextResponse } from 'next/server';

import { DomainNotFoundError, DomainValidationError } from '@/domain/index';

import { jsonError } from './apiResponse';

export function handleRouteError(error: unknown): NextResponse {
  if (error instanceof DomainValidationError) {
    return jsonError(error.message, 422);
  }
  if (error instanceof DomainNotFoundError) {
    return jsonError(error.message, 404);
  }
  // Unknown errors — do not leak internals
  console.error('[Unhandled route error]', error);
  return jsonError('An unexpected error occurred.', 500);
}
