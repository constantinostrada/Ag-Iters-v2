/**
 * LAYER: Application — Use Case
 *
 * CreateIterationUseCase orchestrates the creation of a new IterationEntity.
 *
 * It:
 *  1. Delegates input validation / value-object construction to the domain.
 *  2. Consults the domain service for cross-entity business rules.
 *  3. Persists via the repository interface (no knowledge of DB used).
 *  4. Returns a plain IterationDto (never a raw entity).
 */

import {
  IterationEntity,
  IterationId,
  IterationStatus,
  IterationTitle,
  IterationDomainService,
  type IIterationRepository,
} from '@/domain/index';

import type { CreateIterationDto } from '../dtos/CreateIterationDto';
import type { IterationDto } from '../dtos/IterationDto';
import { IterationMapper } from '../mappers/IterationMapper';
import type { IUuidService } from '../ports/IUuidService';

export class CreateIterationUseCase {
  constructor(
    private readonly iterationRepository: IIterationRepository,
    private readonly iterationDomainService: IterationDomainService,
    private readonly uuidService: IUuidService,
  ) {}

  async execute(dto: CreateIterationDto): Promise<IterationDto> {
    // 1. Build value objects (domain validates invariants)
    const title = IterationTitle.from(dto.title);
    const id = IterationId.from(this.uuidService.generate());
    const now = new Date();

    // 2. Cross-entity business rule check
    const allIterations = await this.iterationRepository.findAll();
    this.iterationDomainService.assertCanCreateIteration(allIterations);
    this.iterationDomainService.assertNoDuplicateTitle(title.value, allIterations);

    // 3. Create the aggregate
    const iteration = IterationEntity.create({
      id,
      title,
      status: IterationStatus.PENDING,
      description: dto.description,
      createdAt: now,
      updatedAt: now,
    });

    // 4. Persist
    await this.iterationRepository.save(iteration);

    // 5. Return DTO (never the entity itself)
    return IterationMapper.toDto(iteration);
  }
}
