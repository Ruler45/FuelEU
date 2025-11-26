// HTTP adapter for Compliance endpoints
import { Router, Request, Response } from 'express';
import { CalculateComplianceBalanceUseCase } from '../../../core/application/CalculateComplianceBalanceUseCase.js';
import { BankRepositoryPort } from '../../../core/ports/BankRepositoryPort.js';

export function createComplianceRouter(
  calculateCB: CalculateComplianceBalanceUseCase,
  bankRepository: BankRepositoryPort
): Router {
  const router = Router();

  // GET /compliance/cb?shipId=X&year=2025 - Calculate CB (original/unadjusted)
  router.get('/cb', async (req: Request, res: Response) => {
    try {
      const { shipId, year } = req.query;
      if (!shipId || !year) {
        return res.status(400).json({ error: 'shipId and year are required' });
      }

      const compliance = await calculateCB.execute(
        shipId as string,
        parseInt(year as string)
      );
      res.json(compliance);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // GET /compliance/adjusted-cb?shipId=X&year=2025 - Get adjusted CB (after banking)
  router.get('/adjusted-cb', async (req: Request, res: Response) => {
    try {
      const { shipId, year } = req.query;
      if (!shipId || !year) {
        return res.status(400).json({ error: 'shipId and year are required' });
      }

      const compliance = await calculateCB.execute(
        shipId as string,
        parseInt(year as string)
      );

      // Get total banked amount for this ship and year
      const totalBanked = await bankRepository.getTotalBanked(
        shipId as string,
        parseInt(year as string)
      );

      // Adjusted CB = Original CB + Banked Amount
      const adjustedCbGco2eq = compliance.cbGco2eq + totalBanked;
      
      res.json({
        ...compliance,
        originalCb: compliance.cbGco2eq,
        totalBanked,
        adjustedCb: adjustedCbGco2eq,
        note: 'Adjusted CB includes banked compliance balance from previous periods'
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}
