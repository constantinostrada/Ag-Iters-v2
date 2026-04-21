/**
 * LAYER: Domain — Repository Interface
 *
 * IIterationRepository declares the persistence contract for IterationEntity.
 * It describes WHAT operations are needed — never HOW they are implemented.
 *
 * The concrete implementation lives in src/infrastructure/.
 */

import type { IterationEntity } from '../entities/IterationEntity';
import type { IterationId } from '../value-objects/IterationId';
import type { IterationStatus } from '../value-objects/IterationStatus';

export interface IIterationRepository {
  /** Persist a new iteration. */
  save(iteration: IterationEntity): Promise<void>;

  /** Overwrite an existing iteration. */
  update(iteration: IterationEntity): Promise<void>;

  /** Find by primary key. Returns null when not found. */
  findById(id: IterationId): Promise<IterationEntity | null>;

  /** Return all iterations, optionally filtered by status. */
  findAll(filterByStatus?: IterationStatus): Promise<IterationEntity[]>;

  /** Remove an iteration by id. */
  delete(id: IterationId): Promise<void>;
}
