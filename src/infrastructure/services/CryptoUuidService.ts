/**
 * LAYER: Infrastructure — Service Implementation
 *
 * CryptoUuidService implements the IUuidService port defined in the
 * application layer using the Node.js built-in `crypto` module.
 *
 * No third-party UUID library is required — Node 14.17+ ships with
 * crypto.randomUUID().
 */

import { randomUUID } from 'crypto';

import type { IUuidService } from '@/application/ports/IUuidService';

export class CryptoUuidService implements IUuidService {
  generate(): string {
    return randomUUID();
  }
}
