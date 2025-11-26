// Domain entity: PoolMember represents a ship's participation in a pool
export class PoolMember {
  constructor(
    public poolId: string,
    public shipId: string,
    public cbBefore: number,
    public cbAfter: number
  ) {}

  getCBChange(): number {
    return this.cbAfter - this.cbBefore;
  }
}
