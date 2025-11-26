// HTTP adapter for Routes endpoints
import { Router, Request, Response } from 'express';
import { GetRoutesUseCase } from '../../../core/application/GetRoutesUseCase.js';
import { SetBaselineUseCase } from '../../../core/application/SetBaselineUseCase.js';
import { CompareRoutesUseCase } from '../../../core/application/CompareRoutesUseCase.js';

export function createRoutesRouter(
  getRoutes: GetRoutesUseCase,
  setBaseline: SetBaselineUseCase,
  compareRoutes: CompareRoutesUseCase
): Router {
  const router = Router();

  // GET /routes - Get all routes with optional filters
  router.get('/', async (req: Request, res: Response) => {
    try {
      const filters: any = {};
      if (req.query.vesselType) filters.vesselType = req.query.vesselType as string;
      if (req.query.fuelType) filters.fuelType = req.query.fuelType as string;
      if (req.query.year) filters.year = parseInt(req.query.year as string);

      const routes = await getRoutes.execute(filters);
      res.json(routes);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // POST /routes/:routeId/baseline - Set baseline route
  router.post('/:routeId/baseline', async (req: Request, res: Response) => {
    try {
      await setBaseline.execute(req.params.routeId);
      res.json({ message: 'Baseline set successfully' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // GET /routes/comparison - Compare baseline vs other routes
  router.get('/comparison', async (req: Request, res: Response) => {
    try {
      const comparison = await compareRoutes.execute();
      res.json(comparison);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  return router;
}
