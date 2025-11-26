// Repository port for Pool entity
import { Pool } from '../domain/Pool';

export interface PoolRepositoryPort {
  save(pool: Pool): Promise<void>;
  findById(id: string): Promise<Pool | null>;
  findByYear(year: number): Promise<Pool[]>;
}
