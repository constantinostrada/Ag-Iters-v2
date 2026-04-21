/**
 * LAYER: Application — Use Case
 *
 * DeleteIterationUseCase removes an iteration permanently.
 * Throws DomainNotFoundError when the iteration doesn't exist.
 */

import {
  DomainNotFoundError,
  IterationId,
  type IIterationRepository,
} from '@/domain/index';

export interface DeleteIterationInput {
  id: string;
}

export class DeleteIterationUseCase {
  constructor(private readonly iterationRepository: IIterationRepository) {}

  async execute(dto: DeleteIterationInput): Promise<void> {
    const id = IterationId.from(dto.id);
    const iteration = await this.iterationRepository.findById(id);

    if (!iteration) {
      throw new DomainNotFoundError('Iteration', dto.id);
    }

    await this.iterationRepository.delete(id);
  }
}
