# Ag-Iters-v2

A production-ready **Next.js 14** + **TypeScript** boilerplate built on **Clean Architecture** principles. It provides a complete REST API for managing *Iterations* (work cycles), fully wired with dependency injection, strict layer isolation, and comprehensive unit tests.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Quick Start](#quick-start)
4. [Project Structure](#project-structure)
5. [Clean Architecture Layers](#clean-architecture-layers)
6. [API Reference](#api-reference)
7. [Testing](#testing)
8. [Linting & Formatting](#linting--formatting)
9. [Environment Variables](#environment-variables)
10. [Extending the Project](#extending-the-project)

---

## Project Overview

Ag-Iters-v2 demonstrates how to build a scalable web application where:

- **Business rules** never leak into HTTP handlers or database code.
- **Use cases** are independently testable without spinning up a server or a database.
- **Infrastructure** (database, UUID service, HTTP clients) is swappable without touching domain or application code.
- All **layer boundaries** are enforced by ESLint rules (`import/no-restricted-paths`).

---

## Tech Stack

| Concern | Technology |
|---|---|
| Framework | [Next.js 14](https://nextjs.org/) (App Router) |
| Language | [TypeScript 5](https://www.typescriptlang.org/) (strict mode) |
| Architecture | Clean Architecture |
| Linting | ESLint + `@typescript-eslint` |
| Formatting | Prettier |
| Testing | Jest + ts-jest |
| UUID generation | Node.js built-in `crypto.randomUUID` |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables
cp .env.example .env.local

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available scripts

| Script | Description |
|---|---|
| `npm run dev` | Start Next.js dev server with hot-reload |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Auto-fix ESLint errors |
| `npm run format` | Format code with Prettier |
| `npm run format:check` | Check formatting without writing |
| `npm run type-check` | Run TypeScript compiler check (no emit) |
| `npm test` | Run Jest tests |
| `npm run test:watch` | Jest in watch mode |
| `npm run test:coverage` | Jest with coverage report |

---

## Project Structure

```
ag-iters-v2/
├── src/
│   ├── domain/                 # Entities, Value Objects, Domain Services, Repo Interfaces
│   │   ├── entities/
│   │   │   └── IterationEntity.ts
│   │   ├── value-objects/
│   │   │   ├── IterationId.ts
│   │   │   ├── IterationStatus.ts
│   │   │   └── IterationTitle.ts
│   │   ├── repositories/
│   │   │   └── IIterationRepository.ts
│   │   ├── services/
│   │   │   └── IterationDomainService.ts
│   │   ├── exceptions/
│   │   │   ├── DomainValidationError.ts
│   │   │   └── DomainNotFoundError.ts
│   │   └── index.ts
│   │
│   ├── application/            # Use Cases, DTOs, Mappers, Port Interfaces
│   │   ├── dtos/
│   │   ├── mappers/
│   │   ├── ports/
│   │   ├── use-cases/
│   │   └── index.ts
│   │
│   ├── infrastructure/         # Repository Implementations, External Clients
│   │   ├── repositories/
│   │   │   └── InMemoryIterationRepository.ts
│   │   ├── services/
│   │   │   └── CryptoUuidService.ts
│   │   └── index.ts
│   │
│   ├── interfaces/             # Controllers, Route Handlers, DI Container
│   │   ├── container.ts
│   │   └── http/
│   │       └── helpers/
│   │
│   ├── app/                    # Next.js App Router
│   │   ├── api/
│   │   │   └── iterations/
│   │   │       ├── route.ts          (GET, POST)
│   │   │       └── [id]/
│   │   │           ├── route.ts      (GET, PATCH, DELETE)
│   │   │           └── status/
│   │   │               └── route.ts  (POST)
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   └── styles/
│       └── globals.css
│
├── CLAUDE.md                   # Global architecture contract
├── architecture.json           # Machine-readable layer rules
├── jest.config.ts
├── next.config.ts
├── tsconfig.json
├── .eslintrc.json
├── .prettierrc
└── package.json
```

---

## Clean Architecture Layers

Clean Architecture organises code in concentric circles where **dependencies only point inward**. Outer layers know about inner layers; inner layers know nothing about outer layers.

```
┌─────────────────────────────────────────────────────┐
│  interfaces/  (HTTP handlers, CLI, DI container)    │
│  ┌───────────────────────────────────────────────┐  │
│  │  application/  (Use Cases, DTOs, Mappers)     │  │
│  │  ┌─────────────────────────────────────────┐  │  │
│  │  │  domain/  (Entities, Value Objects, …)  │  │  │
│  │  └─────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────┘  │
│                                                     │
│  infrastructure/  (DB, HTTP clients, …)             │
│       ↓ implements interfaces from domain/app       │
└─────────────────────────────────────────────────────┘
```

### `src/domain/` — The Heart

Contains **everything** that models your business. Has **zero dependencies** on any framework, library, or outer layer.

- **Entities** — objects with identity and a lifecycle (e.g. `IterationEntity`).
- **Value Objects** — immutable, equality-by-value (e.g. `IterationId`, `IterationTitle`, `IterationStatus`).
- **Domain Services** — logic spanning multiple entities (e.g. `IterationDomainService`).
- **Repository Interfaces** — describe *what* persistence operations are needed (`IIterationRepository`). Never *how*.
- **Domain Exceptions** — `DomainValidationError`, `DomainNotFoundError`.

### `src/application/` — Orchestration

Wires together domain objects to fulfil concrete user actions. Knows *what* to do but not *how* (no SQL, no HTTP).

- **Use Cases** — one class per action, one `execute(dto)` method (e.g. `CreateIterationUseCase`).
- **DTOs** — plain objects that cross layer boundaries (`CreateIterationDto`, `IterationDto`).
- **Mappers** — translate domain entities ↔ DTOs (`IterationMapper`).
- **Port Interfaces** — abstractions for infrastructure services the application needs (`IUuidService`).

### `src/infrastructure/` — Implementation Details

Implements the interfaces defined in domain/application. All I/O lives here.

- **Repository Implementations** — `InMemoryIterationRepository` (swap for Prisma, Drizzle, etc.).
- **Service Implementations** — `CryptoUuidService`.

### `src/interfaces/` — Entry Points

Translates the outside world into use case calls and use case results into external responses.

- **DI Container** (`container.ts`) — the single place where infrastructure is wired to use cases.
- **Route Handlers** — thin Next.js App Router handlers that validate input, call a use case, and serialise the DTO.
- **Error Handler** — maps domain exceptions to HTTP status codes.

---

## API Reference

All endpoints are under `/api/iterations`.

### `GET /api/iterations`

List all iterations. Optionally filter by status.

```
GET /api/iterations?status=PENDING
```

Response `200`:
```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Sprint One",
      "status": "PENDING",
      "description": "First sprint.",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### `POST /api/iterations`

Create a new iteration.

```json
{ "title": "Sprint One", "description": "First sprint." }
```

Response `201` — the created `IterationDto`.

### `GET /api/iterations/:id`

Fetch a single iteration.

### `PATCH /api/iterations/:id`

Update title and/or description.

```json
{ "title": "Sprint One (revised)" }
```

### `DELETE /api/iterations/:id`

Delete an iteration.

### `POST /api/iterations/:id/status`

Advance the lifecycle status.

```json
{ "action": "start" }
```

Valid actions: `start` (PENDING → IN_PROGRESS), `complete` (IN_PROGRESS → COMPLETED), `cancel` (PENDING | IN_PROGRESS → CANCELLED).

---

## Testing

Tests live in `__tests__/` folders within each layer directory, co-located with the code they test.

```bash
npm test                  # run all tests
npm run test:coverage     # generate coverage report
```

Test strategy:

| Layer | Strategy |
|---|---|
| `domain/` | Pure unit tests — no mocking required |
| `application/` | Unit tests with in-memory infrastructure stubs |
| `infrastructure/` | Unit tests against the real implementation |
| `interfaces/` | Integration tests (add with a test HTTP client as needed) |

---

## Linting & Formatting

```bash
npm run lint          # ESLint check
npm run lint:fix      # ESLint auto-fix
npm run format        # Prettier write
npm run format:check  # Prettier dry-run
```

**Layer boundary violations** are caught at lint-time via `eslint-plugin-import`'s `no-restricted-paths` rule. For example, importing `infrastructure` code directly inside `domain` will fail the lint check.

---

## Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | Public URL of the app |
| `NODE_ENV` | `development` | Runtime environment |

---

## Extending the Project

### Adding a new entity

1. **Domain** — create `src/domain/entities/MyEntity.ts`, value objects, and `IMyRepository.ts`.
2. **Application** — create DTOs, a mapper, and use-case files in `src/application/`.
3. **Infrastructure** — implement `IMyRepository` in `src/infrastructure/repositories/`.
4. **Interfaces** — register in `src/interfaces/container.ts`, add Next.js route handlers under `src/app/api/`.

### Swapping the database

Replace `InMemoryIterationRepository` with a real implementation (e.g. Prisma):

```ts
// src/infrastructure/repositories/PrismaIterationRepository.ts
export class PrismaIterationRepository implements IIterationRepository {
  constructor(private readonly prisma: PrismaClient) {}
  // ... implement all methods, mapping DB rows ↔ domain entities
}
```

Update `src/interfaces/container.ts` to instantiate `PrismaIterationRepository` instead. Zero changes needed in the domain or application layer.
