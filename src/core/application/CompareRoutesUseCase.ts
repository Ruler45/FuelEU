// Use case: Compare baseline vs other routes
import { RouteRepositoryPort } from '../ports/RouteRepositoryPort.js';
import { FUEL_EU_CONSTANTS } from '../domain/Constants.js';

export interface ComparisonResult {
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number;
  percentDiff: number;
  compliant: boolean;
  isBaseline: boolean;
}

export class CompareRoutesUseCase {
  constructor(private routeRepository: RouteRepositoryPort) {}

  async execute(): Promise<ComparisonResult[]> {
    const baseline = await this.routeRepository.findBaseline();
    if (!baseline) {
      throw new Error('No baseline route set');
    }

    const allRoutes = await this.routeRepository.findAll();
    const target = FUEL_EU_CONSTANTS.TARGET_INTENSITY_2025;

    return allRoutes.map(route => {
      const percentDiff = ((route.ghgIntensity / baseline.ghgIntensity) - 1) * 100;
      const compliant = route.ghgIntensity <= target;

      return {
        routeId: route.routeId,
        vesselType: route.vesselType,
        fuelType: route.fuelType,
        year: route.year,
        ghgIntensity: route.ghgIntensity,
        percentDiff,
        compliant,
        isBaseline: route.isBaseline
      };
    });
  }
}
