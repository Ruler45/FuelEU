// Use case: Calculate Compliance Balance
import { ComplianceRepositoryPort } from '../ports/ComplianceRepositoryPort.js';
import { RouteRepositoryPort } from '../ports/RouteRepositoryPort.js';
import { ShipCompliance } from '../domain/ShipCompliance.js';
import { FUEL_EU_CONSTANTS } from '../domain/Constants.js';

export class CalculateComplianceBalanceUseCase {
  constructor(
    private complianceRepository: ComplianceRepositoryPort,
    private routeRepository: RouteRepositoryPort
  ) {}

  async execute(shipId: string, year: number): Promise<ShipCompliance> {
    // Check if already calculated
    const existing = await this.complianceRepository.findByShipAndYear(shipId, year);
    if (existing) {
      return existing;
    }

    // Get route for the ship (simplified - in real app would map ship to route)
    const routes = await this.routeRepository.findByFilters({ year });
    if (routes.length === 0) {
      throw new Error(`No routes found for year ${year}`);
    }

    const route = routes[0]; // Simplified: use first route
    const target = FUEL_EU_CONSTANTS.TARGET_INTENSITY_2025;
    const energyInScope = route.calculateEnergyInScope();
    
    // CB = (Target - Actual) × Energy in scope
    const cb = (target - route.ghgIntensity) * energyInScope;

    const compliance = new ShipCompliance(
      `${shipId}-${year}`,
      shipId,
      year,
      cb
    );

    await this.complianceRepository.save(compliance);
    return compliance;
  }
}
