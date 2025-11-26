// Repository port for ShipCompliance entity
import { ShipCompliance } from '../domain/ShipCompliance';

export interface ComplianceRepositoryPort {
  findByShipAndYear(shipId: string, year: number): Promise<ShipCompliance | null>;
  save(compliance: ShipCompliance): Promise<void>;
  update(compliance: ShipCompliance): Promise<void>;
}
