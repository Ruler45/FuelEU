// Use case: Set a route as baseline
import { RouteRepositoryPort } from '../ports/RouteRepositoryPort.js';

export class SetBaselineUseCase {
  constructor(private routeRepository: RouteRepositoryPort) {}

  async execute(routeId: string): Promise<void> {
    const route = await this.routeRepository.findByRouteId(routeId);
    if (!route) {
      throw new Error(`Route ${routeId} not found`);
    }

    // Clear existing baseline
    const currentBaseline = await this.routeRepository.findBaseline();
    if (currentBaseline) {
      currentBaseline.isBaseline = false;
      await this.routeRepository.update(currentBaseline);
    }

    // Set new baseline
    route.setAsBaseline();
    await this.routeRepository.update(route);
  }
}
