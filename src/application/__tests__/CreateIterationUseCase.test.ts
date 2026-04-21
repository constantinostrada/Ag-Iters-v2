/**
 * LAYER: Application — Unit Tests
 *
 * Tests the CreateIterationUseCase with a fake in-memory repository
 * and a deterministic UUID service — no real infrastructure involved.
 */

import { CreateIterationUseCase } from '../use-cases/CreateIterationUseCase';
import { IterationDomainService } from '@/domain/services/IterationDomainService';
import { InMemoryIterationRepository } from '@/infrastructure/repositories/InMemoryIterationRepository';
import { CryptoUuidService } from '@/infrastructure/services/CryptoUuidService';
import { DomainValidationError } from '@/domain/exceptions/DomainValidationError';

/** Stub UUID service that always returns the same value for deterministic tests. */
class StubUuidService {
  private _counter = 0;
  generate(): string {
    this._counter++;
    // Produce valid UUIDs with an incrementing last segment
    const hex = this._counter.toString(16).padStart(12, '0');
    return `550e8400-e29b-41d4-a716-${hex}`;
  }
}

const makeUseCase = () => {
  const repo = new InMemoryIterationRepository();
  const domainService = new IterationDomainService();
  const uuidService = new StubUuidService();
  const useCase = new CreateIterationUseCase(repo, domainService, uuidService);
  return { useCase, repo };
};

describe('CreateIterationUseCase', () => {
  it('creates and returns an IterationDto', async () => {
    const { useCase } = makeUseCase();

    const result = await useCase.execute({
      title: 'Sprint One',
      description: 'First sprint iteration.',
    });

    expect(result.title).toBe('Sprint One');
    expect(result.status).toBe('PENDING');
    expect(result.description).toBe('First sprint iteration.');
    expect(result.id).toBeDefined();
  });

  it('throws DomainValidationError for a title that is too short', async () => {
    const { useCase } = makeUseCase();

    await expect(
      useCase.execute({ title: 'ab', description: '' }),
    ).rejects.toThrow(DomainValidationError);
  });

  it('throws DomainValidationError when a duplicate title exists', async () => {
    const { useCase } = makeUseCase();

    await useCase.execute({ title: 'Sprint One', description: '' });

    await expect(
      useCase.execute({ title: 'Sprint One', description: '' }),
    ).rejects.toThrow(DomainValidationError);
  });

  it('persists the iteration in the repository', async () => {
    const { useCase, repo } = makeUseCase();

    const dto = await useCase.execute({ title: 'Sprint Alpha', description: '' });
    const all = await repo.findAll();

    expect(all).toHaveLength(1);
    expect(all[0].id.value).toBe(dto.id);
  });
});

describe('CryptoUuidService', () => {
  it('generates valid UUID strings', () => {
    const service = new CryptoUuidService();
    const uuid = service.generate();
    expect(uuid).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
  });
});
