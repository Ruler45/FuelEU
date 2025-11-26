// HTTP adapter for Pooling endpoints (Article 21)
import { Router, Request, Response } from 'express';
import { CreatePoolUseCase } from '../../../core/application/CreatePoolUseCase.js';
import { ComplianceRepositoryPort } from '../../../core/ports/ComplianceRepositoryPort.js';

export function createPoolingRouter(
  createPool: CreatePoolUseCase,
  complianceRepository: ComplianceRepositoryPort
): Router {
  const router = Router();

  // GET /pools/available-members?year=2025 - Get ships eligible for pooling
  // This helps you see which ships have compliance balances for a given year
  router.get('/available-members', async (req: Request, res: Response) => {
    try {
      const { year } = req.query;
      if (!year) {
        return res.status(400).json({ 
          error: 'year is required' 
        });
      }

      // Get all compliance records for the specified year
      const complianceRecords = await complianceRepository.findByYear(
        parseInt(year as string)
      );

      // Transform to the format needed for pooling
      const availableMembers = complianceRecords.map(record => ({
        shipId: record.shipId,
        cbBefore: record.cbGco2eq,
        status: record.cbGco2eq >= 0 ? 'surplus' : 'deficit'
      }));

      res.json({
        year: parseInt(year as string),
        availableMembers,
        totalShips: availableMembers.length,
        surplusShips: availableMembers.filter(m => m.cbBefore >= 0).length,
        deficitShips: availableMembers.filter(m => m.cbBefore < 0).length,
        note: 'Use these members to create a pool. cbBefore is in gCO2eq.'
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // POST /pools - Create a pool
  // Body: { year, members: [{ shipId, cbBefore }] }
  router.post('/', async (req: Request, res: Response) => {
    try {
      const { year, members } = req.body;
      if (!year || !members || !Array.isArray(members)) {
        return res.status(400).json({ 
          error: 'year and members array are required' 
        });
      }

      // Validate members structure
      for (const member of members) {
        if (!member.shipId || member.cbBefore == null) {
          return res.status(400).json({ 
            error: 'Each member must have shipId and cbBefore' 
          });
        }
      }

      const pool = await createPool.execute({
        year: parseInt(year),
        members: members.map((m: any) => ({
          shipId: m.shipId,
          cbBefore: parseFloat(m.cbBefore)
        }))
      });

      res.status(201).json(pool);
    } catch (error: any) {
      // Pool validation errors (e.g., sum < 0, invalid exits) come here
      res.status(400).json({ error: error.message });
    }
  });

  return router;
}
