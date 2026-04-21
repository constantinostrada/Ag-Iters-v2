/**
 * LAYER: Interfaces — Dependency Injection Container
 *
 * Wires together infrastructure implementations with application use cases.
 * This is the ONLY place where concrete infrastructure classes are
 * instantiated. All other code depends on interfaces only.
 *
 * In a larger application, replace this manual wiring with a proper DI
 * container such as tsyringe, InversifyJS, or awilix.
 *
 * NOTE: Next.js runs in a serverless-style environment. The singletons here
 * are module-level globals that are reused within the same Node.js process
 * (e.g. across requests in dev mode). For production persistence, replace
 * InMemoryIterationRepository with a database-backed implementation.
 */

import {
  AdvanceIterationStatusUseCase,
  CreateIterationUseCase,
  DeleteIterationUseCase,
  GetIterationUseCase,
  GetMonthlySummaryUseCase,
  ListIterationsUseCase,
  UpdateIterationUseCase,
} from '@/application/index';
import { IterationDomainService } from '@/domain/index';
import {
  CryptoUuidService,
  InMemoryIterationRepository,
  InMemoryTransactionRepository,
} from '@/infrastructure/index';

// ── Infrastructure singletons ─────────────────────────────────────────────
const iterationRepository = new InMemoryIterationRepository();
const transactionRepository = new InMemoryTransactionRepository();
const uuidService = new CryptoUuidService();

// ── Domain services ───────────────────────────────────────────────────────
const iterationDomainService = new IterationDomainService();

// ── Use Case factories ─────────────────────────────────────────────────────
export const makeCreateIterationUseCase = (): CreateIterationUseCase =>
  new CreateIterationUseCase(iterationRepository, iterationDomainService, uuidService);

export const makeGetIterationUseCase = (): GetIterationUseCase =>
  new GetIterationUseCase(iterationRepository);

export const makeListIterationsUseCase = (): ListIterationsUseCase =>
  new ListIterationsUseCase(iterationRepository);

export const makeUpdateIterationUseCase = (): UpdateIterationUseCase =>
  new UpdateIterationUseCase(iterationRepository);

export const makeDeleteIterationUseCase = (): DeleteIterationUseCase =>
  new DeleteIterationUseCase(iterationRepository);

export const makeAdvanceIterationStatusUseCase = (): AdvanceIterationStatusUseCase =>
  new AdvanceIterationStatusUseCase(iterationRepository);

export const makeGetMonthlySummaryUseCase = (): GetMonthlySummaryUseCase =>
  new GetMonthlySummaryUseCase(transactionRepository);

// ── Repository accessors (for test seeding / admin endpoints) ─────────────
export const getTransactionRepository = (): InMemoryTransactionRepository =>
  transactionRepository;
