// Prisma repository adapter for BankEntry entity
import { BankRepositoryPort } from '../../../core/ports/BankRepositoryPort.js';
import { BankEntry } from '../../../core/domain/BankEntry.js';
import { prisma } from './prismaClient.js';

export class PrismaBankRepository implements BankRepositoryPort {
  async findByShipAndYear(shipId: string, year: number): Promise<BankEntry[]> {
    const records = await prisma.bankEntry.findMany({
      where: { shipId, year, amountGco2eq: { gt: 0 } }
    });
    return records.map(this.toDomain);
  }

  async save(entry: BankEntry): Promise<void> {
    await prisma.bankEntry.create({
      data: {
        id: entry.id,
        shipId: entry.shipId,
        year: entry.year,
        amountGco2eq: entry.amountGco2eq
      }
    });
  }

  async update(entry: BankEntry): Promise<void> {
    await prisma.bankEntry.update({
      where: { id: entry.id },
      data: {
        amountGco2eq: entry.amountGco2eq
      }
    });
  }

  async getTotalBanked(shipId: string, year: number): Promise<number> {
    const result = await prisma.bankEntry.aggregate({
      where: { shipId, year, amountGco2eq: { gt: 0 } },
      _sum: { amountGco2eq: true }
    });
    return result._sum.amountGco2eq || 0;
  }

  private toDomain(record: any): BankEntry {
    return new BankEntry(
      record.id,
      record.shipId,
      record.year,
      record.amountGco2eq,
      record.createdAt
    );
  }
}
