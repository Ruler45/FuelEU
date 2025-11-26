// Use case: Bank positive CB
import { BankRepositoryPort } from '../ports/BankRepositoryPort.js';
import { ComplianceRepositoryPort } from '../ports/ComplianceRepositoryPort.js';
import { BankEntry } from '../domain/BankEntry.js';

export class BankSurplusUseCase {
  constructor(
    private bankRepository: BankRepositoryPort,
    private complianceRepository: ComplianceRepositoryPort
  ) {}

  async execute(shipId: string, year: number, amount: number): Promise<BankEntry> {
    const compliance = await this.complianceRepository.findByShipAndYear(shipId, year);
    if (!compliance) {
      throw new Error('Compliance balance not found');
    }

    if (compliance.cbGco2eq <= 0) {
      throw new Error('Cannot bank negative or zero CB');
    }

    if (amount > compliance.cbGco2eq) {
      throw new Error('Cannot bank more than available CB');
    }

    const entry = new BankEntry(
      `${shipId}-${year}-${Date.now()}`,
      shipId,
      year,
      amount
    );

    await this.bankRepository.save(entry);
    
    // Update compliance balance
    compliance.cbGco2eq -= amount;
    await this.complianceRepository.update(compliance);

    return entry;
  }
}
