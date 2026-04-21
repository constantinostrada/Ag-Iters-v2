/**
 * LAYER: Application — DTO
 *
 * CreateIterationDto is the inbound data contract for the
 * CreateIterationUseCase. The interfaces layer is responsible for
 * mapping raw HTTP / CLI input into this shape.
 */

export interface CreateIterationDto {
  title: string;
  description: string;
}
