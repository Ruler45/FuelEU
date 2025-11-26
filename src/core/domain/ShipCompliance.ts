// Domain entity: ShipCompliance represents the compliance balance for a ship in a year
export type ShipId = string;

export class ShipCompliance {
  constructor(
    public id: string,
    public shipId: ShipId,
    public year: number,
    public cbGco2eq: number, // Compliance Balance in gCO₂eq
    public createdAt: Date = new Date()
  ) {}

  isDeficit(): boolean {
    return this.cbGco2eq < 0;
  }

  isSurplus(): boolean {
    return this.cbGco2eq > 0;
  }

  applyBankedAmount(amount: number): void {
    this.cbGco2eq += amount;
  }
}
