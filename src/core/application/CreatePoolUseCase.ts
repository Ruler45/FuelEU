// Use case: Create a compliance pool
import { PoolRepositoryPort } from '../ports/PoolRepositoryPort.js';
import { ComplianceRepositoryPort } from '../ports/ComplianceRepositoryPort.js';
import { Pool } from '../domain/Pool.js';
import { PoolMember } from '../domain/PoolMember.js';

export interface CreatePoolRequest {
  year: number;
  members: Array<{ shipId: string; cbBefore: number }>;
}

export class CreatePoolUseCase {
  constructor(
    private poolRepository: PoolRepositoryPort,
    private complianceRepository: ComplianceRepositoryPort
  ) {}

  async execute(request: CreatePoolRequest): Promise<Pool> {
    // Validate sum of CB >= 0
    const totalCB = request.members.reduce((sum, m) => sum + m.cbBefore, 0);
    if (totalCB < 0) {
      throw new Error('Pool total CB must be non-negative');
    }

    // Greedy allocation: sort desc by CB, transfer surplus to deficits
    const sorted = [...request.members].sort((a, b) => b.cbBefore - a.cbBefore);
    const poolMembers: PoolMember[] = [];
    
    // Start with initial values
    const cbAfter = sorted.map(m => m.cbBefore);
    
    // Simple greedy: surplus ships give to deficit ships
    for (let i = 0; i < sorted.length; i++) {
      if (cbAfter[i] > 0) {
        for (let j = sorted.length - 1; j > i; j--) {
          if (cbAfter[j] < 0) {
            const transfer = Math.min(cbAfter[i], -cbAfter[j]);
            cbAfter[i] -= transfer;
            cbAfter[j] += transfer;
          }
        }
      }
    }

    // Create pool members
    for (let i = 0; i < sorted.length; i++) {
      // Validate rules
      if (sorted[i].cbBefore < 0 && cbAfter[i] < sorted[i].cbBefore) {
        throw new Error('Deficit ship cannot exit worse');
      }
      if (sorted[i].cbBefore > 0 && cbAfter[i] < 0) {
        throw new Error('Surplus ship cannot exit negative');
      }

      poolMembers.push(
        new PoolMember('pool-id', sorted[i].shipId, sorted[i].cbBefore, cbAfter[i])
      );
    }

    const pool = new Pool(`pool-${Date.now()}`, request.year, poolMembers);
    
    if (!pool.isValid()) {
      throw new Error('Invalid pool configuration');
    }

    // Update pool members with actual pool ID
    poolMembers.forEach(m => m.poolId = pool.id);

    await this.poolRepository.save(pool);
    return pool;
  }
}
