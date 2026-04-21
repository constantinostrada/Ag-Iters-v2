/**
 * LAYER: Application — DTO
 *
 * TransactionDto is the outbound representation of a TransactionEntity,
 * safe to serialise to JSON and send over the wire.
 */

import type { Currency, TransactionType } from '@/domain/index';

export interface TransactionDto {
  id: string;
  amount: number;
  currency: Currency;
  type: TransactionType;
  description: string;
  createdAt: string;
}
