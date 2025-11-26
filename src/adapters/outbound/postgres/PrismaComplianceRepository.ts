// Prisma repository adapter for ShipCompliance entity
import { ComplianceRepositoryPort } from '../../../core/ports/ComplianceRepositoryPort.js';
import { ShipCompliance } from '../../../core/domain/ShipCompliance.js';
import { prisma } from './prismaClient.js';

export class PrismaComplianceRepository implements ComplianceRepositoryPort {
  async findByShipAndYear(shipId: string, year: number): Promise<ShipCompliance | null> {
    const record = await prisma.shipCompliance.findUnique({
      where: { shipId_year: { shipId, year } }
    });
    return record ? this.toDomain(record) : null;
  }

  async findByYear(year: number): Promise<ShipCompliance[]> {
    const records = await prisma.shipCompliance.findMany({
      where: { year }
    });
    return records.map((record: any) => this.toDomain(record));
  }

  async save(compliance: ShipCompliance): Promise<void> {
    await prisma.shipCompliance.create({
      data: {
        id: compliance.id,
        shipId: compliance.shipId,
        year: compliance.year,
        cbGco2eq: compliance.cbGco2eq
      }
    });
  }

  async update(compliance: ShipCompliance): Promise<void> {
    await prisma.shipCompliance.update({
      where: { id: compliance.id },
      data: {
        cbGco2eq: compliance.cbGco2eq
      }
    });
  }

  private toDomain(record: any): ShipCompliance {
    return new ShipCompliance(
      record.id,
      record.shipId,
      record.year,
      record.cbGco2eq,
      record.createdAt
    );
  }
}
