/**
 * LAYER: Application — Use Case
 *
 * AdvanceIterationStatusUseCase handles the explicit lifecycle transitions
 * for an iteration: start, complete, or cancel.
 *
 * The actual state machine / invariant enforcement is delegated entirely
 * to the IterationEntity (domain layer).
 */

import {
  DomainNotFoundError,
  IterationId,
  type IIterationRepository,
} from '@/domain/index';

import type { IterationDto } from '../dtos/IterationDto';
import { IterationMapper } from '../mappers/IterationMapper';

export type TransitionAction = 'start' | 'complete' | 'cancel';

export interface AdvanceIterationStatusInput {
  id: string;
  action: TransitionAction;
}

export class AdvanceIterationStatusUseCase {
  constructor(private readonly iterationRepository: IIterationRepository) {}

  async execute(dto: AdvanceIterationStatusInput): Promise<IterationDto> {
    const id = IterationId.from(dto.id);
    const iteration = await this.iterationRepository.findById(id);

    if (!iteration) {
      throw new DomainNotFoundError('Iteration', dto.id);
    }

    switch (dto.action) {
      case 'start':
        iteration.start();
        break;
      case 'complete':
        iteration.complete();
        break;
      case 'cancel':
        iteration.cancel();
        break;
    }

    await this.iterationRepository.update(iteration);
    return IterationMapper.toDto(iteration);
  }
}
