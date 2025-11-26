// Use case: Apply banked surplus to deficit
import { BankRepositoryPort } from '../ports/BankRepositoryPort.js';
import { ComplianceRepositoryPort } from '../ports/ComplianceRepositoryPort.js';

export class ApplyBankedUseCase {
  constructor(
    private bankRepository: BankRepositoryPort,
    private complianceRepository: ComplianceRepositoryPort
  ) {}

  async execute(shipId: string, year: number, amount: number): Promise<void> {
    const totalBanked = await this.bankRepository.getTotalBanked(shipId, year);
    if (amount > totalBanked) {
      throw new Error('Insufficient banked amount');
    }

    const compliance = await this.complianceRepository.findByShipAndYear(shipId, year);
    if (!compliance) {
      throw new Error('Compliance balance not found');
    }

    // Apply to compliance balance
    compliance.applyBankedAmount(amount);
    await this.complianceRepository.update(compliance);

    // Reduce banked entries (simplified - should deduct from specific entries)
    const entries = await this.bankRepository.findByShipAndYear(shipId, year);
    let remaining = amount;
    for (const entry of entries) {
      if (remaining <= 0) break;
      const toApply = Math.min(remaining, entry.amountGco2eq);
      entry.apply(toApply);
      await this.bankRepository.update(entry);
      remaining -= toApply;
    }
  }
}
