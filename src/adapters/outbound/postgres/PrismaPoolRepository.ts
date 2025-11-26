// Prisma repository adapter for Pool entity
import { PoolRepositoryPort } from '../../../core/ports/PoolRepositoryPort.js';
import { Pool } from '../../../core/domain/Pool.js';
import { PoolMember } from '../../../core/domain/PoolMember.js';
import { prisma } from './prismaClient.js';

export class PrismaPoolRepository implements PoolRepositoryPort {
  async save(pool: Pool): Promise<void> {
    await prisma.pool.create({
      data: {
        id: pool.id,
        year: pool.year,
        members: {
          create: pool.members.map(m => ({
            id: `${pool.id}-${m.shipId}`,
            shipId: m.shipId,
            cbBefore: m.cbBefore,
            cbAfter: m.cbAfter
          }))
        }
      }
    });
  }

  async findById(id: string): Promise<Pool | null> {
    const record = await prisma.pool.findUnique({
      where: { id },
      include: { members: true }
    });
    return record ? this.toDomain(record) : null;
  }

  async findByYear(year: number): Promise<Pool[]> {
    const records = await prisma.pool.findMany({
      where: { year },
      include: { members: true }
    });
    return records.map(this.toDomain);
  }

  private toDomain(record: any): Pool {
    const members = record.members.map((m: any) =>
      new PoolMember(record.id, m.shipId, m.cbBefore, m.cbAfter)
    );
    return new Pool(record.id, record.year, members, record.createdAt);
  }
}
