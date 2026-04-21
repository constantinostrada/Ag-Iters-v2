/**
 * LAYER: Application — Mapper
 *
 * IterationMapper converts between domain entities and application DTOs.
 * The mapper lives in the application layer because it bridges domain
 * objects (inward) with the DTO contract (outward).
 */

import type { IterationEntity } from '@/domain/entities/IterationEntity';

import type { IterationDto } from '../dtos/IterationDto';

export class IterationMapper {
  static toDto(entity: IterationEntity): IterationDto {
    return {
      id: entity.id.value,
      title: entity.title.value,
      status: entity.status.value,
      description: entity.description,
      createdAt: entity.createdAt.toISOString(),
      updatedAt: entity.updatedAt.toISOString(),
    };
  }

  static toDtoList(entities: IterationEntity[]): IterationDto[] {
    return entities.map(IterationMapper.toDto);
  }
}
