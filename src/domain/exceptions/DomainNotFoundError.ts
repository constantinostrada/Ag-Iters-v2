/**
 * LAYER: Domain — Exception
 *
 * DomainNotFoundError is thrown when an aggregate cannot be located.
 * Upper layers may map this to HTTP 404 Not Found.
 */
export class DomainNotFoundError extends Error {
  readonly name = 'DomainNotFoundError';

  constructor(resource: string, id: string) {
    super(`${resource} with id "${id}" was not found.`);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
