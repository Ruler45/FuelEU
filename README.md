# FuelEU Maritime - Compliance Dashboard

Full-stack implementation of FuelEU Maritime compliance module with hexagonal architecture.

## Architecture

- **Frontend**: React + TypeScript + TailwindCSS
- **Backend**: Node.js + TypeScript + Express + Prisma + PostgreSQL
- **Architecture**: Hexagonal (Ports & Adapters / Clean Architecture)

### Folder Structure

```app
src/
  core/
    domain/          # Domain entities (Route, ShipCompliance, BankEntry, Pool, PoolMember)
    application/     # Use cases (business logic)
    ports/           # Repository interfaces
  adapters/
    ui/              # React components and hooks
    inbound/http/    # Express routes
    outbound/postgres/ # Prisma repositories
    infrastructure/  # API clients
  infrastructure/
    db/              # Database config
    server/          # Express server
  shared/            # Shared utilities
```

## Setup

1) Install dependencies

```bash
pnpm install
```

2) Configure environment

```bash
cp .env.example .env
# Edit .env with your DATABASE_URL (Render Postgres external URL)
```

3) Push schema and seed data

```bash
pnpm run db:push
```

This will:

- Create all database tables (routes, ship_compliance, bank_entries, pools, pool_members)
- Seed initial route data (R001-R005)

4) Generate Prisma client

```bash
pnpm exec prisma generate
```

## Running the Application

### Development Mode

Run both backend and frontend concurrently:

```bash
pnpm run dev
```

Or run separately:

- Backend (port 4000):

```bash
pnpm run dev:server
```

- Frontend (Vite, port 5173):

```bash
pnpm run dev:client
```

### Access Points

- Frontend: <http://localhost:5173/>
- Backend API: <http://localhost:4000/>
- Health Check: <http://localhost:4000/health>

## API Endpoints

### Routes

- `GET /routes` - Get all routes (with optional filters)
- `POST /routes/:routeId/baseline` - Set baseline route
- `GET /routes/comparison` - Compare baseline vs other routes

### Compliance

- `GET /compliance/cb?shipId=X&year=2025` - Calculate CB
- `GET /compliance/adjusted-cb?shipId=X&year=2025` - Get adjusted CB (after banking)

### Banking

- `GET /banking/records?shipId=X&year=2025` - Get bank entries
- `POST /banking/bank` - Bank positive CB
- `POST /banking/apply` - Apply banked surplus

### Pooling

- `POST /pools` - Create compliance pool

## Features Implemented

### ✅ Backend (Core Business Logic)

1. **Routes Management**
   - Domain: `Route` entity with GHG intensity calculations
   - Use Cases: GetRoutes, SetBaseline, CompareRoutes
   - Formulas: Energy in scope, percent difference

2. **Compliance Balance**
   - Domain: `ShipCompliance` entity
   - Use Case: CalculateComplianceBalance
   - Formula: CB = (Target - Actual) × Energy in scope
   - Target: 89.3368 gCO₂e/MJ (2% below 91.16)

3. **Banking (Article 20)**
   - Domain: `BankEntry` entity
   - Use Cases: BankSurplus, ApplyBanked
   - Validation: Cannot bank negative/zero CB

4. **Pooling (Article 21)**
   - Domain: `Pool`, `PoolMember` entities
   - Use Case: CreatePool with greedy allocation
   - Rules:
     - Sum of CB ≥ 0
     - Deficit ships cannot exit worse
     - Surplus ships cannot exit negative

### 📋 Ready for Implementation

- HTTP Adapters (Express routes) - structure ready in `src/adapters/inbound/http/`
- Prisma Repositories - structure ready in `src/adapters/outbound/postgres/`
- Frontend UI Components - structure ready in `src/adapters/ui/`
- Four tabs: Routes, Compare, Banking, Pooling

## Database Schema

Tables created:

- `Route` - Route data with GHG intensity
- `ShipCompliance` - Computed CB records
- `BankEntry` - Banked surplus tracking
- `Pool` - Pool registry
- `PoolMember` - Pool member allocations

Seed data includes 5 routes (R001-R005) from the specification.

## Next Steps (For You to Implement)

1. **HTTP Adapters**: Wire use cases to Express routes in `src/adapters/inbound/http/`
2. **Prisma Repositories**: Implement repository ports in `src/adapters/outbound/postgres/`
3. **Frontend Components**: Build React components for the 4 tabs in `src/adapters/ui/`
4. **Testing**: Add unit tests for use cases and integration tests for API endpoints
5. **Documentation**: Create `AGENT_WORKFLOW.md` and `REFLECTION.md`

## Tech Stack

- **Runtime**: Node.js 22+ with ES Modules
- **Backend**: Express, TypeScript, Prisma
- **Frontend**: React 18, Vite, TailwindCSS 4
- **Database**: PostgreSQL (Render serverless)
- **Dev Tools**: nodemon, ts-node/esm loader, concurrently

## Notes

- The project uses **true ESM** (not CommonJS) for both frontend and backend
- Server runs via `nodemon` + `ts-node/esm` loader for hot reload
- Vite config set to serve from `src/client`
- Prisma schema configured for serverless Postgres with `relationMode = "prisma"`
- All domain logic is in `src/core/` with no framework dependencies (hexagonal architecture)

## Troubleshooting

If port 5173 is in use, Vite will pick the next available port (5174, etc.).

To force strict port:

```ts
// vite.config.ts
server: { port: 5173, strictPort: true }
```

For Prisma connection issues with Render:

- Ensure you use the **external connection URL** from Render dashboard
- May need `?sslmode=require` appended to DATABASE_URL
