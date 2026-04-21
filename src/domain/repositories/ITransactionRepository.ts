/**
 * LAYER: Domain — Repository Interface
 *
 * ITransactionRepository declares the persistence contract for
 * TransactionEntity. It describes WHAT operations are needed — never HOW
 * they are implemented.
 *
 * The concrete implementation lives in src/infrastructure/.
 */

import type { TransactionEntity } from '../entities/TransactionEntity';
import type { MonthPeriod } from '../value-objects/MonthPeriod';
import type { TransactionId } from '../value-objects/TransactionId';

export interface ITransactionRepository {
  /** Persist a new transaction. */
  save(transaction: TransactionEntity): Promise<void>;

  /** Find by primary key. Returns null when not found. */
  findById(id: TransactionId): Promise<TransactionEntity | null>;

  /** Return all transactions, unfiltered. */
  findAll(): Promise<TransactionEntity[]>;

  /**
   * Return all transactions whose `occurredAt` falls within the given month.
   * Filtering by month is a common enough access pattern to warrant a
   * first-class repository method — it allows infrastructure to optimise
   * (e.g. indexed queries) without leaking details to the application layer.
   */
  findByMonth(month: MonthPeriod): Promise<TransactionEntity[]>;

  /** Remove a transaction by id. */
  delete(id: TransactionId): Promise<void>;
}
