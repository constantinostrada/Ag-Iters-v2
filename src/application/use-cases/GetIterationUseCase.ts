/**
 * LAYER: Application — Use Case
 *
 * GetIterationUseCase retrieves a single iteration by its id.
 * Throws DomainNotFoundError when the iteration does not exist.
 */

import { DomainNotFoundError, IterationId, type IIterationRepository } from '@/domain/index';

import type { IterationDto } from '../dtos/IterationDto';
import { IterationMapper } from '../mappers/IterationMapper';

export interface GetIterationInput {
  id: string;
}

export class GetIterationUseCase {
  constructor(private readonly iterationRepository: IIterationRepository) {}

  async execute(dto: GetIterationInput): Promise<IterationDto> {
    const id = IterationId.from(dto.id);
    const iteration = await this.iterationRepository.findById(id);

    if (!iteration) {
      throw new DomainNotFoundError('Iteration', dto.id);
    }

    return IterationMapper.toDto(iteration);
  }
}
