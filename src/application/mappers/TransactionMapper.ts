/**
 * LAYER: Application — Mapper
 *
 * TransactionMapper converts a domain TransactionEntity into an outbound
 * TransactionDto. It bridges the domain (inward) with the JSON contract
 * (outward) without leaking entity internals.
 */

import type { TransactionEntity } from '@/domain/index';

import type { TransactionDto } from '../dtos/TransactionDto';

export class TransactionMapper {
  static toDto(entity: TransactionEntity): TransactionDto {
    return {
      id: entity.id,
      amount: entity.amount,
      currency: entity.currency,
      type: entity.type,
      description: entity.description,
      createdAt: entity.createdAt.toISOString(),
    };
  }
}
