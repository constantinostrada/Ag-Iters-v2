/**
 * LAYER: Application — DTO
 *
 * UpdateIterationDto carries partial update data for an existing iteration.
 */

export interface UpdateIterationDto {
  id: string;
  title?: string;
  description?: string;
}
