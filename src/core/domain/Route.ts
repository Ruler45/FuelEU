// Domain entity: Route represents a shipping route with fuel and emissions data
export type RouteId = string;
export type VesselType = 'Container' | 'BulkCarrier' | 'Tanker' | 'RoRo';
export type FuelType = 'HFO' | 'LNG' | 'MGO';

export class Route {
  constructor(
    public id: RouteId,
    public routeId: string,
    public vesselType: VesselType,
    public fuelType: FuelType,
    public year: number,
    public ghgIntensity: number, // gCO₂e/MJ
    public fuelConsumption: number, // tonnes
    public distance: number, // km
    public totalEmissions: number, // tonnes CO2
    public isBaseline: boolean = false
  ) {}

  setAsBaseline(): void {
    this.isBaseline = true;
  }

  calculateEnergyInScope(): number {
    // Energy in scope (MJ) = fuelConsumption × 41,000 MJ/t
    return this.fuelConsumption * 41000;
  }
}
