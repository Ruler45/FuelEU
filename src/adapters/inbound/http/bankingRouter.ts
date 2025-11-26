// HTTP adapter for Banking endpoints (Article 20)
import { Router, Request, Response } from 'express';
import { BankSurplusUseCase } from '../../../core/application/BankSurplusUseCase.js';
import { ApplyBankedUseCase } from '../../../core/application/ApplyBankedUseCase.js';
import { BankRepositoryPort } from '../../../core/ports/BankRepositoryPort.js';

export function createBankingRouter(
  bankSurplus: BankSurplusUseCase,
  applyBanked: ApplyBankedUseCase,
  bankRepository: BankRepositoryPort
): Router {
  const router = Router();

  // GET /banking/records?shipId=X&year=Y - Get banking records
  router.get('/records', async (req: Request, res: Response) => {
    try {
      const { shipId, year } = req.query;
      if (!shipId || !year) {
        return res.status(400).json({ 
          error: 'shipId and year are required' 
        });
      }

      const records = await bankRepository.findByShipAndYear(
        shipId as string,
        parseInt(year as string)
      );

      // Also get total banked amount
      const totalBanked = await bankRepository.getTotalBanked(
        shipId as string,
        parseInt(year as string)
      );

      res.json({
        records,
        totalBanked
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // POST /banking/bank - Bank surplus
  // Body: { shipId, year, amount }
  router.post('/bank', async (req: Request, res: Response) => {
    try {
      const { shipId, year, amount } = req.body;
      if (!shipId || !year || amount == null) {
        return res.status(400).json({ 
          error: 'shipId, year, and amount are required' 
        });
      }

      const entry = await bankSurplus.execute(
        shipId,
        parseInt(year),
        parseFloat(amount)
      );
      res.status(201).json(entry);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // POST /banking/apply - Apply banked CB
  // Body: { shipId, year, amount }
  router.post('/apply', async (req: Request, res: Response) => {
    try {
      const { shipId, year, amount } = req.body;
      if (!shipId || !year || amount == null) {
        return res.status(400).json({ 
          error: 'shipId, year, and amount are required' 
        });
      }

      const compliance = await applyBanked.execute(
        shipId,
        parseInt(year),
        parseFloat(amount)
      );
      res.json(compliance);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  return router;
}
