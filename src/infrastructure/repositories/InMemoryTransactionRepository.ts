/**
 * LAYER: Infrastructure — Repository Implementation
 *
 * InMemoryTransactionRepository is a process-scoped store that fulfils the
 * ITransactionRepository contract. It uses a simple module-level array as
 * required by the current task (no DB yet): `const transactions: Transaction[] = []`.
 *
 * Replace with a database-backed implementation for production without
 * changing any domain or application code.
 */

import type {
  Currency,
  ITransactionRepository,
  TransactionType,
} from '@/domain/index';
import { TransactionEntity } from '@/domain/index';

/** Plain serialisable snapshot stored in memory. */
interface TransactionSnapshot {
  id: string;
  amount: number;
  currency: Currency;
  type: TransactionType;
  description: string;
  createdAt: Date;
}

export class InMemoryTransactionRepository implements ITransactionRepository {
  /** In-memory store (per task spec: "const transactions: Transaction[] = []"). */
  private readonly transactions: TransactionSnapshot[] = [];

  async save(transaction: TransactionEntity): Promise<void> {
    this.transactions.push(this.toSnapshot(transaction));
  }

  async findAll(): Promise<TransactionEntity[]> {
    return this.transactions.map((s) => this.toDomain(s));
  }

  async findById(id: string): Promise<TransactionEntity | null> {
    const snapshot = this.transactions.find((t) => t.id === id);
    return snapshot ? this.toDomain(snapshot) : null;
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  private toSnapshot(entity: TransactionEntity): TransactionSnapshot {
    return {
      id: entity.id,
      amount: entity.amount,
      currency: entity.currency,
      type: entity.type,
      description: entity.description,
      createdAt: entity.createdAt,
    };
  }

  private toDomain(snapshot: TransactionSnapshot): TransactionEntity {
    return TransactionEntity.create({
      id: snapshot.id,
      amount: snapshot.amount,
      currency: snapshot.currency,
      type: snapshot.type,
      description: snapshot.description,
      createdAt: snapshot.createdAt,
    });
  }
}
