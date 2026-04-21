/**
 * LAYER: Domain — Public barrel
 *
 * Re-exports every public symbol from the domain layer.
 * Consumers (application layer) import from here.
 */

// Entities
export { IterationEntity } from './entities/IterationEntity';
export type { IterationProps } from './entities/IterationEntity';
export { TransactionEntity, SUPPORTED_CURRENCIES } from './entities/TransactionEntity';
export type {
  TransactionProps,
  TransactionType,
  Currency,
} from './entities/TransactionEntity';

// Value Objects
export { IterationId } from './value-objects/IterationId';
export { IterationStatus } from './value-objects/IterationStatus';
export type { IterationStatusValue } from './value-objects/IterationStatus';
export { IterationTitle } from './value-objects/IterationTitle';

// Repository Interfaces
export type { IIterationRepository } from './repositories/IIterationRepository';
export type { ITransactionRepository } from './repositories/ITransactionRepository';

// Domain Services
export { IterationDomainService } from './services/IterationDomainService';
export { validateTransaction } from './services/validateTransaction';
export type { ValidatedTransactionInput } from './services/validateTransaction';

// Exceptions
export { DomainValidationError } from './exceptions/DomainValidationError';
export { DomainNotFoundError } from './exceptions/DomainNotFoundError';
export { TransactionValidationError } from './exceptions/TransactionValidationError';
