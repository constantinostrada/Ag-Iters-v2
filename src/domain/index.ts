/**
 * LAYER: Domain — Public barrel
 *
 * Re-exports every public symbol from the domain layer.
 * Consumers (application layer) import from here.
 */

// Entities
export { IterationEntity } from './entities/IterationEntity';
export type { IterationProps } from './entities/IterationEntity';
export { validateTransaction } from './entities/Transaction';
export type { Transaction, TransactionType } from './entities/Transaction';

// Value Objects
export { IterationId } from './value-objects/IterationId';
export { IterationStatus } from './value-objects/IterationStatus';
export type { IterationStatusValue } from './value-objects/IterationStatus';
export { IterationTitle } from './value-objects/IterationTitle';

// Repository Interfaces
export type { IIterationRepository } from './repositories/IIterationRepository';

// Domain Services
export { IterationDomainService } from './services/IterationDomainService';

// Exceptions
export { DomainValidationError } from './exceptions/DomainValidationError';
export { DomainNotFoundError } from './exceptions/DomainNotFoundError';
export { ValidationError } from './exceptions/ValidationError';
