/**
 * LAYER: Infrastructure — Repository Implementation
 *
 * InMemoryTransactionRepository is a simple, process-scoped store that
 * fulfils the ITransactionRepository interface from the domain layer.
 *
 * Use this for development, testing, and demos. Replace with a
 * database-backed implementation for production without changing any
 * application or domain code.
 */

import {
  TransactionAmount,
  TransactionCategory,
  TransactionEntity,
  TransactionId,
  TransactionType,
  type ITransactionRepository,
  type MonthPeriod,
} from '@/domain/index';

/** Plain serialisable snapshot stored in memory. */
interface TransactionSnapshot {
  id: string;
  type: string;
  amount: number;
  category: string;
  occurredAt: Date;
  description: string;
}

export class InMemoryTransactionRepository implements ITransactionRepository {
  private readonly store = new Map<string, TransactionSnapshot>();

  async save(transaction: TransactionEntity): Promise<void> {
    this.store.set(transaction.id.value, this.toSnapshot(transaction));
  }

  async findById(id: TransactionId): Promise<TransactionEntity | null> {
    const snapshot = this.store.get(id.value);
    return snapshot ? this.toDomain(snapshot) : null;
  }

  async findAll(): Promise<TransactionEntity[]> {
    return [...this.store.values()].map((s) => this.toDomain(s));
  }

  async findByMonth(month: MonthPeriod): Promise<TransactionEntity[]> {
    return [...this.store.values()]
      .filter((s) => month.contains(s.occurredAt))
      .map((s) => this.toDomain(s));
  }

  async delete(id: TransactionId): Promise<void> {
    this.store.delete(id.value);
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  private toSnapshot(entity: TransactionEntity): TransactionSnapshot {
    return {
      id: entity.id.value,
      type: entity.type.value,
      amount: entity.amount.value,
      category: entity.category.value,
      occurredAt: entity.occurredAt,
      description: entity.description,
    };
  }

  private toDomain(snapshot: TransactionSnapshot): TransactionEntity {
    return TransactionEntity.create({
      id: TransactionId.from(snapshot.id),
      type: TransactionType.from(snapshot.type),
      amount: TransactionAmount.from(snapshot.amount),
      category: TransactionCategory.from(snapshot.category),
      occurredAt: snapshot.occurredAt,
      description: snapshot.description,
    });
  }
}
