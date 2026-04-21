/**
 * LAYER: Domain — Domain Service
 *
 * IterationDomainService contains business logic that spans multiple entities
 * or that doesn't naturally belong to a single entity.
 *
 * Domain services must remain pure: they receive all dependencies via
 * constructor injection and never access infrastructure or external I/O.
 */

import { DomainValidationError } from '../exceptions/DomainValidationError';
import type { IterationEntity } from '../entities/IterationEntity';

export class IterationDomainService {
  /**
   * Determines whether a new iteration can be created given the existing ones.
   *
   * Business rule: At most 10 IN_PROGRESS iterations may exist at once.
   */
  assertCanCreateIteration(existingIterations: IterationEntity[]): void {
    const inProgressCount = existingIterations.filter((it) =>
      it.status.value === 'IN_PROGRESS',
    ).length;

    if (inProgressCount >= 10) {
      throw new DomainValidationError(
        'Cannot create a new iteration: the limit of 10 concurrent in-progress iterations has been reached.',
      );
    }
  }

  /**
   * Finds duplicate titles within a collection.
   * Business rule: Two iterations may not share the exact same title.
   */
  assertNoDuplicateTitle(
    title: string,
    existingIterations: IterationEntity[],
  ): void {
    const duplicate = existingIterations.find(
      (it) => it.title.value.toLowerCase() === title.toLowerCase(),
    );
    if (duplicate) {
      throw new DomainValidationError(
        `An iteration with title "${title}" already exists (id: ${duplicate.id.value}).`,
      );
    }
  }
}
