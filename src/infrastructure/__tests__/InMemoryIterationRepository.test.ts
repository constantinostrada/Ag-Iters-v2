/**
 * LAYER: Infrastructure — Unit Tests
 *
 * Tests the InMemoryIterationRepository against the IIterationRepository
 * contract.
 */

import { IterationEntity } from '@/domain/entities/IterationEntity';
import { IterationId } from '@/domain/value-objects/IterationId';
import { IterationStatus } from '@/domain/value-objects/IterationStatus';
import { IterationTitle } from '@/domain/value-objects/IterationTitle';

import { InMemoryIterationRepository } from '../repositories/InMemoryIterationRepository';

const makeEntity = (id: string, status = IterationStatus.PENDING) =>
  IterationEntity.create({
    id: IterationId.from(id),
    title: IterationTitle.from(`Iteration ${id.slice(0, 8)}`),
    status,
    description: 'Test description.',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

const ID_A = '550e8400-e29b-41d4-a716-446655440001';
const ID_B = '550e8400-e29b-41d4-a716-446655440002';

describe('InMemoryIterationRepository', () => {
  let repo: InMemoryIterationRepository;

  beforeEach(() => {
    repo = new InMemoryIterationRepository();
  });

  it('saves and retrieves an iteration by id', async () => {
    const entity = makeEntity(ID_A);
    await repo.save(entity);
    const found = await repo.findById(IterationId.from(ID_A));
    expect(found).not.toBeNull();
    expect(found!.id.value).toBe(ID_A);
  });

  it('returns null for an unknown id', async () => {
    const found = await repo.findById(IterationId.from(ID_A));
    expect(found).toBeNull();
  });

  it('lists all iterations', async () => {
    await repo.save(makeEntity(ID_A));
    await repo.save(makeEntity(ID_B));
    const all = await repo.findAll();
    expect(all).toHaveLength(2);
  });

  it('filters by status', async () => {
    await repo.save(makeEntity(ID_A, IterationStatus.PENDING));
    await repo.save(makeEntity(ID_B, IterationStatus.IN_PROGRESS));

    const pending = await repo.findAll(IterationStatus.PENDING);
    expect(pending).toHaveLength(1);
    expect(pending[0].status.value).toBe('PENDING');
  });

  it('updates an iteration', async () => {
    const entity = makeEntity(ID_A);
    await repo.save(entity);
    entity.start();
    await repo.update(entity);

    const found = await repo.findById(IterationId.from(ID_A));
    expect(found!.status.value).toBe('IN_PROGRESS');
  });

  it('deletes an iteration', async () => {
    await repo.save(makeEntity(ID_A));
    await repo.delete(IterationId.from(ID_A));
    const found = await repo.findById(IterationId.from(ID_A));
    expect(found).toBeNull();
  });
});
