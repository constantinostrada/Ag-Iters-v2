/**
 * LAYER: Infrastructure — Repository Implementation
 *
 * InMemoryIterationRepository is a simple, process-scoped store that fulfils
 * the IIterationRepository interface from the domain layer.
 *
 * Use this for development, testing, and demos. Replace with a
 * database-backed implementation (e.g. PrismaIterationRepository) for
 * production without changing any application or domain code.
 *
 * Rules enforced:
 *  - Maps stored plain objects back to domain entities on every read.
 *  - No business logic — this is pure I/O.
 *  - Errors from the store are wrapped and re-thrown as DomainNotFoundError
 *    where appropriate (the application layer handles them).
 */

import {
  IterationEntity,
  IterationId,
  IterationStatus,
  IterationTitle,
  type IIterationRepository,
} from '@/domain/index';

import type { IterationStatus as IterationStatusType } from '@/domain/value-objects/IterationStatus';

/** Plain serialisable snapshot stored in memory. */
interface IterationSnapshot {
  id: string;
  title: string;
  status: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export class InMemoryIterationRepository implements IIterationRepository {
  private readonly store = new Map<string, IterationSnapshot>();

  async save(iteration: IterationEntity): Promise<void> {
    this.store.set(iteration.id.value, this.toSnapshot(iteration));
  }

  async update(iteration: IterationEntity): Promise<void> {
    this.store.set(iteration.id.value, this.toSnapshot(iteration));
  }

  async findById(id: IterationId): Promise<IterationEntity | null> {
    const snapshot = this.store.get(id.value);
    return snapshot ? this.toDomain(snapshot) : null;
  }

  async findAll(filterByStatus?: IterationStatusType): Promise<IterationEntity[]> {
    const snapshots = [...this.store.values()];
    const filtered = filterByStatus
      ? snapshots.filter((s) => s.status === filterByStatus.value)
      : snapshots;

    return filtered.map((s) => this.toDomain(s));
  }

  async delete(id: IterationId): Promise<void> {
    this.store.delete(id.value);
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  private toSnapshot(entity: IterationEntity): IterationSnapshot {
    return {
      id: entity.id.value,
      title: entity.title.value,
      status: entity.status.value,
      description: entity.description,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  private toDomain(snapshot: IterationSnapshot): IterationEntity {
    return IterationEntity.create({
      id: IterationId.from(snapshot.id),
      title: IterationTitle.from(snapshot.title),
      status: IterationStatus.from(snapshot.status),
      description: snapshot.description,
      createdAt: snapshot.createdAt,
      updatedAt: snapshot.updatedAt,
    });
  }
}
