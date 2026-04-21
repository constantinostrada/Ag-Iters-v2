/**
 * LAYER: Domain — Unit Tests
 *
 * Tests domain invariants directly against the entity and value objects.
 * No mocking of infrastructure is needed — this is pure domain logic.
 */

import { IterationEntity } from '../entities/IterationEntity';
import { DomainValidationError } from '../exceptions/DomainValidationError';
import { IterationId } from '../value-objects/IterationId';
import { IterationStatus } from '../value-objects/IterationStatus';
import { IterationTitle } from '../value-objects/IterationTitle';

const makeIteration = (overrides: Partial<{
  title: string;
  description: string;
  status: IterationStatus;
}> = {}) =>
  IterationEntity.create({
    id: IterationId.from('550e8400-e29b-41d4-a716-446655440000'),
    title: IterationTitle.from(overrides.title ?? 'Test Iteration'),
    status: overrides.status ?? IterationStatus.PENDING,
    description: overrides.description ?? 'A test description.',
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-01T00:00:00Z'),
  });

describe('IterationEntity', () => {
  describe('create()', () => {
    it('creates a valid iteration', () => {
      const iteration = makeIteration();
      expect(iteration.title.value).toBe('Test Iteration');
      expect(iteration.status.value).toBe('PENDING');
    });

    it('throws when description exceeds 2000 characters', () => {
      expect(() => makeIteration({ description: 'x'.repeat(2001) })).toThrow(
        DomainValidationError,
      );
    });
  });

  describe('start()', () => {
    it('transitions from PENDING to IN_PROGRESS', () => {
      const iteration = makeIteration();
      iteration.start();
      expect(iteration.status.value).toBe('IN_PROGRESS');
    });

    it('throws when not in PENDING state', () => {
      const iteration = makeIteration({ status: IterationStatus.IN_PROGRESS });
      expect(() => iteration.start()).toThrow(DomainValidationError);
    });
  });

  describe('complete()', () => {
    it('transitions from IN_PROGRESS to COMPLETED', () => {
      const iteration = makeIteration({ status: IterationStatus.IN_PROGRESS });
      iteration.complete();
      expect(iteration.status.value).toBe('COMPLETED');
    });

    it('throws when not in IN_PROGRESS state', () => {
      const iteration = makeIteration();
      expect(() => iteration.complete()).toThrow(DomainValidationError);
    });
  });

  describe('cancel()', () => {
    it('cancels a PENDING iteration', () => {
      const iteration = makeIteration();
      iteration.cancel();
      expect(iteration.status.value).toBe('CANCELLED');
    });

    it('cancels an IN_PROGRESS iteration', () => {
      const iteration = makeIteration({ status: IterationStatus.IN_PROGRESS });
      iteration.cancel();
      expect(iteration.status.value).toBe('CANCELLED');
    });

    it('throws when already COMPLETED', () => {
      const iteration = makeIteration({ status: IterationStatus.COMPLETED });
      expect(() => iteration.cancel()).toThrow(DomainValidationError);
    });

    it('throws when already CANCELLED', () => {
      const iteration = makeIteration({ status: IterationStatus.CANCELLED });
      expect(() => iteration.cancel()).toThrow(DomainValidationError);
    });
  });

  describe('updateDescription()', () => {
    it('updates the description', () => {
      const iteration = makeIteration();
      iteration.updateDescription('Updated description.');
      expect(iteration.description).toBe('Updated description.');
    });

    it('throws when new description exceeds 2000 characters', () => {
      const iteration = makeIteration();
      expect(() => iteration.updateDescription('x'.repeat(2001))).toThrow(
        DomainValidationError,
      );
    });
  });
});

describe('IterationId', () => {
  it('accepts a valid UUID', () => {
    const id = IterationId.from('550e8400-e29b-41d4-a716-446655440000');
    expect(id.value).toBe('550e8400-e29b-41d4-a716-446655440000');
  });

  it('rejects an invalid UUID', () => {
    expect(() => IterationId.from('not-a-uuid')).toThrow(DomainValidationError);
  });

  it('provides structural equality', () => {
    const a = IterationId.from('550e8400-e29b-41d4-a716-446655440000');
    const b = IterationId.from('550e8400-e29b-41d4-a716-446655440000');
    expect(a.equals(b)).toBe(true);
  });
});

describe('IterationTitle', () => {
  it('trims whitespace', () => {
    expect(IterationTitle.from('  Sprint 1  ').value).toBe('Sprint 1');
  });

  it('rejects titles shorter than 3 characters', () => {
    expect(() => IterationTitle.from('ab')).toThrow(DomainValidationError);
  });

  it('rejects titles longer than 120 characters', () => {
    expect(() => IterationTitle.from('a'.repeat(121))).toThrow(DomainValidationError);
  });
});

describe('IterationStatus', () => {
  it('rejects unknown statuses', () => {
    expect(() => IterationStatus.from('UNKNOWN')).toThrow(DomainValidationError);
  });
});
