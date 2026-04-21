/**
 * LAYER: Application — Use Case
 *
 * CreateTransactionUseCase orchestrates the creation of a new transaction.
 *
 * Responsibilities:
 *  1. Run the domain-layer `validateTransaction` on the raw input.
 *  2. Generate a UUID via the injected IUuidService port.
 *  3. Build a TransactionEntity (domain invariants enforced in its factory).
 *  4. Persist via the repository interface.
 *  5. Return a plain TransactionDto (never the entity itself).
 *
 * The use case has no knowledge of HTTP, Express, Next.js, or storage
 * technology — all collaborators are abstractions.
 */

import {
  TransactionEntity,
  validateTransaction,
  type ITransactionRepository,
} from '@/domain/index';

import type { TransactionDto } from '../dtos/TransactionDto';
import { TransactionMapper } from '../mappers/TransactionMapper';
import type { IUuidService } from '../ports/IUuidService';

export class CreateTransactionUseCase {
  constructor(
    private readonly transactionRepository: ITransactionRepository,
    private readonly uuidService: IUuidService,
  ) {}

  async execute(rawInput: unknown): Promise<TransactionDto> {
    // 1. Validate (throws TransactionValidationError on failure)
    const validated = validateTransaction(rawInput);

    // 2. Assign a UUID
    const id = this.uuidService.generate();

    // 3. Build entity
    const transaction = TransactionEntity.create({
      id,
      amount: validated.amount,
      currency: validated.currency,
      type: validated.type,
      description: validated.description,
      createdAt: new Date(),
    });

    // 4. Persist
    await this.transactionRepository.save(transaction);

    // 5. Return DTO
    return TransactionMapper.toDto(transaction);
  }
}
