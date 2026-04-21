/**
 * LAYER: Domain — Public barrel
 *
 * Re-exports every public symbol from the domain layer.
 * Consumers (application layer) import from here.
 */

// Entities
export { IterationEntity } from './entities/IterationEntity';
export type { IterationProps } from './entities/IterationEntity';
export { TransactionEntity } from './entities/TransactionEntity';
export type { TransactionProps } from './entities/TransactionEntity';

// Value Objects
export { IterationId } from './value-objects/IterationId';
export { IterationStatus } from './value-objects/IterationStatus';
export type { IterationStatusValue } from './value-objects/IterationStatus';
export { IterationTitle } from './value-objects/IterationTitle';
export { MonthPeriod } from './value-objects/MonthPeriod';
export { TransactionAmount } from './value-objects/TransactionAmount';
export { TransactionCategory } from './value-objects/TransactionCategory';
export { TransactionId } from './value-objects/TransactionId';
export { TransactionType } from './value-objects/TransactionType';
export type { TransactionTypeValue } from './value-objects/TransactionType';

// Repository Interfaces
export type { IIterationRepository } from './repositories/IIterationRepository';
export type { ITransactionRepository } from './repositories/ITransactionRepository';

// Domain Services
export { IterationDomainService } from './services/IterationDomainService';

// Exceptions
export { DomainValidationError } from './exceptions/DomainValidationError';
export { DomainNotFoundError } from './exceptions/DomainNotFoundError';
