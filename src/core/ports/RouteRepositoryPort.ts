// Repository port for Route entity
import { Route, RouteId } from '../domain/Route';

export interface RouteRepositoryPort {
  findAll(): Promise<Route[]>;
  findById(id: RouteId): Promise<Route | null>;
  findByRouteId(routeId: string): Promise<Route | null>;
  findBaseline(): Promise<Route | null>;
  save(route: Route): Promise<void>;
  update(route: Route): Promise<void>;
  findByFilters(filters: {
    vesselType?: string;
    fuelType?: string;
    year?: number;
  }): Promise<Route[]>;
}
