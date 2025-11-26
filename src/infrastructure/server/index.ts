import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';

// Import repositories
import { PrismaRouteRepository } from '../../adapters/outbound/postgres/PrismaRouteRepository.js';
import { PrismaComplianceRepository } from '../../adapters/outbound/postgres/PrismaComplianceRepository.js';
import { PrismaBankRepository } from '../../adapters/outbound/postgres/PrismaBankRepository.js';
import { PrismaPoolRepository } from '../../adapters/outbound/postgres/PrismaPoolRepository.js';

// Import use cases
import { GetRoutesUseCase } from '../../core/application/GetRoutesUseCase.js';
import { SetBaselineUseCase } from '../../core/application/SetBaselineUseCase.js';
import { CompareRoutesUseCase } from '../../core/application/CompareRoutesUseCase.js';
import { CalculateComplianceBalanceUseCase } from '../../core/application/CalculateComplianceBalanceUseCase.js';
import { BankSurplusUseCase } from '../../core/application/BankSurplusUseCase.js';
import { ApplyBankedUseCase } from '../../core/application/ApplyBankedUseCase.js';
import { CreatePoolUseCase } from '../../core/application/CreatePoolUseCase.js';

// Import routers
import { createRoutesRouter } from '../../adapters/inbound/http/routesRouter.js';
import { createComplianceRouter } from '../../adapters/inbound/http/complianceRouter.js';
import { createBankingRouter } from '../../adapters/inbound/http/bankingRouter.js';
import { createPoolingRouter } from '../../adapters/inbound/http/poolingRouter.js';

const app = express();

// Parse CORS origins from environment variable
const corsOrigins = process.env.CORS_ORIGINS 
  ? process.env.CORS_ORIGINS.split(',').map(origin => origin.trim())
  : ['http://localhost:5173', 'http://localhost:5174'];

// Enable CORS for frontend
app.use(cors({
  origin: corsOrigins,
  credentials: true
}));

app.use(bodyParser.json());

// Instantiate repositories (adapters for outbound ports)
const routeRepository = new PrismaRouteRepository();
const complianceRepository = new PrismaComplianceRepository();
const bankRepository = new PrismaBankRepository();
const poolRepository = new PrismaPoolRepository();

// Instantiate use cases (core application layer)
const getRoutes = new GetRoutesUseCase(routeRepository);
const setBaseline = new SetBaselineUseCase(routeRepository);
const compareRoutes = new CompareRoutesUseCase(routeRepository);
const calculateCB = new CalculateComplianceBalanceUseCase(complianceRepository, routeRepository);
const bankSurplus = new BankSurplusUseCase(bankRepository, complianceRepository);
const applyBanked = new ApplyBankedUseCase(bankRepository, complianceRepository);
const createPool = new CreatePoolUseCase(poolRepository, complianceRepository);

// Create and mount routers (adapters for inbound ports)
app.use('/routes', createRoutesRouter(getRoutes, setBaseline, compareRoutes));
app.use('/compliance', createComplianceRouter(calculateCB, bankRepository));
app.use('/banking', createBankingRouter(bankSurplus, applyBanked, bankRepository));
app.use('/pools', createPoolingRouter(createPool, complianceRepository));

app.get('/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));


