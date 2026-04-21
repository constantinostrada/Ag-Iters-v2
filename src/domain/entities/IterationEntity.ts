/**
 * LAYER: Domain — Entity
 *
 * IterationEntity represents a single iteration (work cycle) within
 * the Ag-Iters-v2 system. It is the core aggregate root.
 *
 * Invariants are enforced inside the constructor; no business logic
 * is allowed to leak out of this file into application or infrastructure.
 */

import { IterationId } from '../value-objects/IterationId';
import { IterationStatus } from '../value-objects/IterationStatus';
import { IterationTitle } from '../value-objects/IterationTitle';
import { DomainValidationError } from '../exceptions/DomainValidationError';

export interface IterationProps {
  id: IterationId;
  title: IterationTitle;
  status: IterationStatus;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export class IterationEntity {
  private readonly _id: IterationId;
  private _title: IterationTitle;
  private _status: IterationStatus;
  private _description: string;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: IterationProps) {
    this._id = props.id;
    this._title = props.title;
    this._status = props.status;
    this._description = props.description;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  // ── Factory ───────────────────────────────────────────────────────────────

  static create(props: IterationProps): IterationEntity {
    if (props.description.length > 2000) {
      throw new DomainValidationError(
        'Iteration description must not exceed 2 000 characters.',
      );
    }
    return new IterationEntity(props);
  }

  // ── Accessors ─────────────────────────────────────────────────────────────

  get id(): IterationId {
    return this._id;
  }

  get title(): IterationTitle {
    return this._title;
  }

  get status(): IterationStatus {
    return this._status;
  }

  get description(): string {
    return this._description;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  // ── Behaviour ─────────────────────────────────────────────────────────────

  /** Start the iteration (only allowed from PENDING). */
  start(): void {
    if (!this._status.equals(IterationStatus.PENDING)) {
      throw new DomainValidationError(
        `Iteration can only be started from PENDING status, but current status is "${this._status.value}".`,
      );
    }
    this._status = IterationStatus.IN_PROGRESS;
    this._touch();
  }

  /** Complete the iteration (only allowed from IN_PROGRESS). */
  complete(): void {
    if (!this._status.equals(IterationStatus.IN_PROGRESS)) {
      throw new DomainValidationError(
        `Iteration can only be completed from IN_PROGRESS status, but current status is "${this._status.value}".`,
      );
    }
    this._status = IterationStatus.COMPLETED;
    this._touch();
  }

  /** Cancel the iteration (allowed from PENDING or IN_PROGRESS). */
  cancel(): void {
    if (this._status.equals(IterationStatus.COMPLETED)) {
      throw new DomainValidationError('A completed iteration cannot be cancelled.');
    }
    if (this._status.equals(IterationStatus.CANCELLED)) {
      throw new DomainValidationError('Iteration is already cancelled.');
    }
    this._status = IterationStatus.CANCELLED;
    this._touch();
  }

  updateDescription(newDescription: string): void {
    if (newDescription.length > 2000) {
      throw new DomainValidationError(
        'Iteration description must not exceed 2 000 characters.',
      );
    }
    this._description = newDescription;
    this._touch();
  }

  updateTitle(newTitle: IterationTitle): void {
    this._title = newTitle;
    this._touch();
  }

  // ── Equality ──────────────────────────────────────────────────────────────

  equals(other: IterationEntity): boolean {
    return this._id.equals(other._id);
  }

  // ── Private helpers ───────────────────────────────────────────────────────

  private _touch(): void {
    this._updatedAt = new Date();
  }
}
