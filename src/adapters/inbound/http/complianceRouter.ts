// HTTP adapter for Compliance endpoints
import { Router, Request, Response } from 'express';
import { CalculateComplianceBalanceUseCase } from '../../../core/application/CalculateComplianceBalanceUseCase.js';

export function createComplianceRouter(
  calculateCB: CalculateComplianceBalanceUseCase
): Router {
  const router = Router();

  // GET /compliance/cb?shipId=X&year=2025 - Calculate CB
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

  // GET /compliance/adjusted-cb?shipId=X&year=2025 - Get adjusted CB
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
      
      // In a real implementation, this would apply banking adjustments
      res.json(compliance);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}
