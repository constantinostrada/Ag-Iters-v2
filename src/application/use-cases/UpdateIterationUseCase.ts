/**
 * LAYER: Application — Use Case
 *
 * UpdateIterationUseCase applies partial updates (title, description) to
 * an existing iteration.
 */

import {
  DomainNotFoundError,
  IterationId,
  IterationTitle,
  type IIterationRepository,
} from '@/domain/index';

import type { UpdateIterationDto } from '../dtos/UpdateIterationDto';
import type { IterationDto } from '../dtos/IterationDto';
import { IterationMapper } from '../mappers/IterationMapper';

export class UpdateIterationUseCase {
  constructor(private readonly iterationRepository: IIterationRepository) {}

  async execute(dto: UpdateIterationDto): Promise<IterationDto> {
    const id = IterationId.from(dto.id);
    const iteration = await this.iterationRepository.findById(id);

    if (!iteration) {
      throw new DomainNotFoundError('Iteration', dto.id);
    }

    if (dto.title !== undefined) {
      iteration.updateTitle(IterationTitle.from(dto.title));
    }

    if (dto.description !== undefined) {
      iteration.updateDescription(dto.description);
    }

    await this.iterationRepository.update(iteration);
    return IterationMapper.toDto(iteration);
  }
}
