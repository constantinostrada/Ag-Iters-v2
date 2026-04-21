/**
 * LAYER: Domain — Repository Interface
 *
 * ITransactionRepository declares the persistence contract for
 * TransactionEntity. Describes WHAT operations are needed, never HOW.
 */

import type { TransactionEntity } from '../entities/TransactionEntity';

export interface ITransactionRepository {
  /** Persist a new transaction. */
  save(transaction: TransactionEntity): Promise<void>;

  /** Return all transactions (insertion order). */
  findAll(): Promise<TransactionEntity[]>;

  /** Find by id. Returns null when not found. */
  findById(id: string): Promise<TransactionEntity | null>;
}
