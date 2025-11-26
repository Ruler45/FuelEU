// Repository port for BankEntry entity
import { BankEntry } from '../domain/BankEntry';

export interface BankRepositoryPort {
  findByShipAndYear(shipId: string, year: number): Promise<BankEntry[]>;
  save(entry: BankEntry): Promise<void>;
  update(entry: BankEntry): Promise<void>;
  getTotalBanked(shipId: string, year: number): Promise<number>;
}
