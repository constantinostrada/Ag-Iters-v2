/**
 * LAYER: Application — Use Case
 *
 * ListIterationsUseCase returns all iterations, with an optional status filter.
 */

import { IterationStatus, type IIterationRepository } from '@/domain/index';

import type { IterationDto } from '../dtos/IterationDto';
import type { IterationStatusValue } from '@/domain/value-objects/IterationStatus';
import { IterationMapper } from '../mappers/IterationMapper';

export interface ListIterationsInput {
  filterByStatus?: IterationStatusValue;
}

export class ListIterationsUseCase {
  constructor(private readonly iterationRepository: IIterationRepository) {}

  async execute(dto: ListIterationsInput = {}): Promise<IterationDto[]> {
    const statusFilter = dto.filterByStatus
      ? IterationStatus.from(dto.filterByStatus)
      : undefined;

    const iterations = await this.iterationRepository.findAll(statusFilter);
    return IterationMapper.toDtoList(iterations);
  }
}
