// Use case: Get all routes with optional filters
import { RouteRepositoryPort } from '../ports/RouteRepositoryPort.js';
import { Route } from '../domain/Route.js';

export class GetRoutesUseCase {
  constructor(private routeRepository: RouteRepositoryPort) {}

  async execute(filters?: {
    vesselType?: string;
    fuelType?: string;
    year?: number;
  }): Promise<Route[]> {
    if (filters && Object.keys(filters).length > 0) {
      return this.routeRepository.findByFilters(filters);
    }
    return this.routeRepository.findAll();
  }
}
