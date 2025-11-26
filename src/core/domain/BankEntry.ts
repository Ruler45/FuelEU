// Domain entity: BankEntry represents banked surplus CB
export class BankEntry {
  constructor(
    public id: string,
    public shipId: string,
    public year: number,
    public amountGco2eq: number,
    public createdAt: Date = new Date()
  ) {
    if (amountGco2eq <= 0) {
      throw new Error('Bank amount must be positive');
    }
  }

  apply(amount: number): void {
    if (amount > this.amountGco2eq) {
      throw new Error('Cannot apply more than available banked amount');
    }
    this.amountGco2eq -= amount;
  }
}
