// Domain entity: Pool represents a pooling arrangement among ships
import { PoolMember } from './PoolMember';

export class Pool {
  constructor(
    public id: string,
    public year: number,
    public members: PoolMember[],
    public createdAt: Date = new Date()
  ) {}

  getTotalCB(): number {
    return this.members.reduce((sum, m) => sum + m.cbBefore, 0);
  }

  isValid(): boolean {
    // Rule: Sum of CB must be >= 0
    if (this.getTotalCB() < 0) {
      return false;
    }

    // Rule: Deficit ships cannot exit worse, surplus ships cannot exit negative
    for (const member of this.members) {
      if (member.cbBefore < 0 && member.cbAfter < member.cbBefore) {
        return false;
      }
      if (member.cbBefore > 0 && member.cbAfter < 0) {
        return false;
      }
    }

    return true;
  }
}
