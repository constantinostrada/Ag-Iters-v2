/**
 * LAYER: Interfaces — Response Helpers
 *
 * Thin utilities for building consistent Next.js Response objects.
 * These helpers contain zero business logic.
 */

import { NextResponse } from 'next/server';

export function jsonOk<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ success: true, data }, { status });
}

export function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ success: false, error: message }, { status });
}
