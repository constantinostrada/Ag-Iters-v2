/**
 * LAYER: Application — Port (outbound interface)
 *
 * IUuidService defines the contract for UUID generation.
 * The concrete implementation belongs in infrastructure.
 */
export interface IUuidService {
  generate(): string;
}
