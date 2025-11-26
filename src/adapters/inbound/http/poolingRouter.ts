// HTTP adapter for Pooling endpoints (Article 21)
import { Router, Request, Response } from 'express';
import { CreatePoolUseCase } from '../../../core/application/CreatePoolUseCase.js';

export function createPoolingRouter(
  createPool: CreatePoolUseCase
): Router {
  const router = Router();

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
