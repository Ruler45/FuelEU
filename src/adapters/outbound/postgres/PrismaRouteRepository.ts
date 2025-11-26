// Prisma repository adapter for Route entity
import { RouteRepositoryPort } from '../../../core/ports/RouteRepositoryPort.js';
import { Route, RouteId } from '../../../core/domain/Route.js';
import { prisma } from './prismaClient.js';

export class PrismaRouteRepository implements RouteRepositoryPort {
  async findAll(): Promise<Route[]> {
    const routes = await prisma.route.findMany();
    return routes.map(this.toDomain);
  }

  async findById(id: RouteId): Promise<Route | null> {
    const route = await prisma.route.findUnique({ where: { id } });
    return route ? this.toDomain(route) : null;
  }

  async findByRouteId(routeId: string): Promise<Route | null> {
    const route = await prisma.route.findUnique({ where: { routeId } });
    return route ? this.toDomain(route) : null;
  }

  async findBaseline(): Promise<Route | null> {
    const route = await prisma.route.findFirst({ where: { isBaseline: true } });
    return route ? this.toDomain(route) : null;
  }

  async save(route: Route): Promise<void> {
    await prisma.route.create({
      data: {
        id: route.id,
        routeId: route.routeId,
        vesselType: route.vesselType,
        fuelType: route.fuelType,
        year: route.year,
        ghgIntensity: route.ghgIntensity,
        fuelConsumption: route.fuelConsumption,
        distance: route.distance,
        totalEmissions: route.totalEmissions,
        isBaseline: route.isBaseline
      }
    });
  }

  async update(route: Route): Promise<void> {
    await prisma.route.update({
      where: { id: route.id },
      data: {
        routeId: route.routeId,
        vesselType: route.vesselType,
        fuelType: route.fuelType,
        year: route.year,
        ghgIntensity: route.ghgIntensity,
        fuelConsumption: route.fuelConsumption,
        distance: route.distance,
        totalEmissions: route.totalEmissions,
        isBaseline: route.isBaseline
      }
    });
  }

  async findByFilters(filters: {
    vesselType?: string;
    fuelType?: string;
    year?: number;
  }): Promise<Route[]> {
    const where: any = {};
    if (filters.vesselType) where.vesselType = filters.vesselType;
    if (filters.fuelType) where.fuelType = filters.fuelType;
    if (filters.year) where.year = filters.year;

    const routes = await prisma.route.findMany({ where });
    return routes.map(this.toDomain);
  }

  private toDomain(record: any): Route {
    return new Route(
      record.id,
      record.routeId,
      record.vesselType,
      record.fuelType,
      record.year,
      record.ghgIntensity,
      record.fuelConsumption,
      record.distance,
      record.totalEmissions,
      record.isBaseline
    );
  }
}
