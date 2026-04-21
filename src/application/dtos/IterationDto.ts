/**
 * LAYER: Application — DTO
 *
 * IterationDto is the outbound data contract returned by every use case
 * that deals with iterations. It never exposes raw domain entities to
 * outer layers.
 */

import type { IterationStatusValue } from '@/domain/value-objects/IterationStatus';

export interface IterationDto {
  id: string;
  title: string;
  status: IterationStatusValue;
  description: string;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}
