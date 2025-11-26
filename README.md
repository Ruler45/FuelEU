# FuelEU Maritime - Compliance Management Platform

Full-stack implementation of FuelEU Maritime compliance platform (Articles 19, 20, 21) with hexagonal architecture. A complete solution for managing shipping routes, calculating compliance balance, banking surplus, and creating compliance pools.

## Architecture

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS 3
- **Backend**: Node.js 22 + TypeScript + Express + Prisma + PostgreSQL
- **Architecture**: Hexagonal (Ports & Adapters / Clean Architecture)
- **Module System**: Pure ESM (ES Modules)

### Folder Structure

```bash

src/
  core/
    domain/          # Domain entities (Route, ShipCompliance, BankEntry, Pool, PoolMember, Constants)
    application/     # Use cases (7 business logic implementations)
    ports/           # Repository interfaces (4 ports)
  adapters/
    ui/              # React components (RoutesTab, CompareTab, BankingTab, PoolingTab)
    inbound/http/    # Express routers (routes, compliance, banking, pooling)
    outbound/postgres/ # Prisma repositories (4 implementations)
  infrastructure/
    server/          # Express server with CORS
  client/
    App.tsx          # Main React app with tab navigation
    main.tsx         # React entry point
    index.css        # Tailwind directives
prisma/
  schema.prisma      # Database schema (5 tables)
  seed.ts            # Seed script (5 routes from KPIs)
```

## Setup

1. Install dependencies

```bash
pnpm install
```

2. Configure environment

```bash
cp .env.example .env
# Edit .env with your configuration:
# - DATABASE_URL: Your PostgreSQL connection string (Render external URL)
# - PORT: Backend server port (default: 4000)
# - VITE_PORT: Frontend dev server port (default: 5173)
# - VITE_API_URL: Backend API URL (default: http://localhost:4000)
# - CORS_ORIGINS: Comma-separated list of allowed origins (default: http://localhost:5173,http://localhost:5174)
```

3. Push schema and seed data

```bash
pnpm run db:push
```

This will:

- Create all database tables (routes, ship_compliance, bank_entries, pools, pool_members)
- Seed initial route data (R001-R005 from KPIs dataset)
- R001 is set as the baseline route

4. Generate Prisma client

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

- Backend (port $PORT):

```bash
pnpm run dev:server
```

- Frontend (Vite, port 5173):

```bash
pnpm run dev:client
```

### Access Points

- **Frontend**: <http://localhost:5173/>
- **Backend API**: <http://localhost:$PORT/>
- **Health Check**: <http://localhost:$PORT/health>

Open the frontend in your browser to access the full UI with 4 tabs:

- **Routes**: View all routes, set baseline
- **Compare**: Compare all routes vs baseline
- **Banking**: Bank surplus or apply banked surplus to deficits
- **Pooling**: Create compliance pools between ships

## API Endpoints

### Routes

- `GET /routes` - Get all routes with baseline status
- `GET /routes/:routeId` - Get specific route
- `POST /routes/:routeId/baseline` - Set route as baseline
- `GET /routes/comparison` - Compare all routes against baseline (returns percentDiff, compliant status)

### Compliance

- `GET /compliance/cb?shipId=X&year=2025` - Calculate compliance balance (unadjusted)
- `GET /compliance/adjusted-cb?shipId=X&year=2025` - Get adjusted CB (includes banked surplus)

### Banking (Article 20)

- `GET /banking/records?shipId=X&year=2025` - Get banking records with total banked
- `POST /banking/bank` - Bank positive compliance balance

  ```json
  { "shipId": "SHIP001", "year": 2025, "amount": 500.00 }
  ```

- `POST /banking/apply` - Apply banked surplus to cover deficit

  ```json
  { "shipId": "SHIP001", "year": 2025, "amount": 300.00 }
  ```

### Pooling (Article 21)

- `GET /pools/available-members?year=2025` - Get ships available for pooling with CB status
- `POST /pools` - Create compliance pool

  ```json
  {
    "year": 2025,
    "members": [
      { "shipId": "SHIP001", "cbBefore": 500.00 },
      { "shipId": "SHIP002", "cbBefore": -200.00 }
    ]
  }
  ```

## Features Implemented

### ✅ Complete Full-Stack Application

#### Backend (Core Business Logic)

1. **Routes Management (Article 19)**
   - Domain: `Route` entity with GHG intensity calculations
   - Use Cases: `GetRoutesUseCase`, `SetBaselineUseCase`, `CompareRoutesUseCase`
   - Formulas: Energy in scope, percent difference vs baseline
   - Repository: `PrismaRouteRepository`
   - HTTP Router: `routesRouter` with 3 endpoints

2. **Compliance Balance Calculation**
   - Domain: `ShipCompliance` entity
   - Use Case: `CalculateComplianceBalanceUseCase`
   - Formula: CB = (Target - Actual) × Energy in scope
   - Target Intensity: 89.3368 gCO₂e/MJ (2% below 91.16)
   - Adjusted CB = Original CB + Total Banked Amount
   - Repository: `PrismaComplianceRepository` with `findByYear()` method
   - HTTP Router: `complianceRouter` with `/cb` and `/adjusted-cb` endpoints

3. **Banking (Article 20)**
   - Domain: `BankEntry` entity
   - Use Cases: `BankSurplusUseCase`, `ApplyBankedUseCase`
   - Validation: Cannot bank negative/zero CB
   - Banking increases adjusted compliance balance
   - Repository: `PrismaBankRepository`
   - HTTP Router: `bankingRouter` with `/bank`, `/apply`, `/records` endpoints

4. **Pooling (Article 21)**
   - Domain: `Pool`, `PoolMember` entities
   - Use Case: `CreatePoolUseCase` with greedy allocation algorithm
   - Rules:
     - Sum of all members' CB ≥ 0
     - Deficit ships cannot exit worse than entry
     - Surplus ships cannot exit with negative CB
   - Repository: `PrismaPoolRepository`
   - HTTP Router: `poolingRouter` with `/` (POST) and `/available-members` (GET)

#### Frontend (React UI)

**Main App** (`src/client/App.tsx`)

- Clean header with logo and title
- Tab navigation system (4 tabs)
- Responsive layout with max-width container
- Consistent design system

**Routes Tab** (`src/adapters/ui/RoutesTab.tsx`)

- View all routes in a table
- Set any route as baseline
- Green left border indicator for baseline route
- Refresh button to reload data
- Empty state with icon

**Compare Tab** (`src/adapters/ui/CompareTab.tsx`)

- Display current baseline route info
- Compare all routes vs baseline button
- Results table showing:
  - GHG Intensity
  - Percent difference (color-coded)
  - Compliant/Non-Compliant badges
- Baseline route marked with blue badge

**Banking Tab** (`src/adapters/ui/BankingTab.tsx`)

- **Bank Surplus Form** (blue): Store surplus for future use
- **Apply Banked Surplus Form** (green): Use banked surplus to cover deficits
- View banking records with total banked amount
- Detailed records table with timestamps
- Empty state when no records found

**Pooling Tab** (`src/adapters/ui/PoolingTab.tsx`)

- Load available ships for a specific year
- Select multiple ships with checkboxes
- Shows surplus/deficit status for each ship
- Real-time total CB calculation
- Validation: Cannot create pool with negative total CB
- Results table showing CB before/after pooling
- Change indicators with arrows

#### Infrastructure

- **Express Server** (`src/infrastructure/server/index.ts`)
  - CORS enabled for `localhost:5173` and `localhost:5174`
  - All 4 routers mounted
  - Health check endpoint
  - Error handling middleware

- **Database** (PostgreSQL via Prisma)
  - 5 tables: Route, ShipCompliance, BankEntry, Pool, PoolMember
  - Seeded with 5 routes (R001-R005)
  - R001 set as baseline (89.12 gCO₂e/MJ)
  - Configured for serverless with `relationMode = "prisma"`

- **ESM Configuration**
  - Pure ES Modules throughout
  - `.js` extensions in all TypeScript imports
  - `ts-node/esm` loader for development
  - Vite bundler for frontend

## Database Schema

Tables:

- **Route** - Route data with GHG intensity, fuel consumption, distance, emissions
  - Includes `isBaseline` flag
  - Unique index on `routeId`

- **ShipCompliance** - Computed compliance balance records
  - Stores calculated CB per ship/year
  - Unique index on `shipId + year`

- **BankEntry** - Banked surplus tracking
  - Records each banking transaction
  - Includes timestamp and amount

- **Pool** - Pool registry
  - Tracks year and pool metadata

- **PoolMember** - Pool member allocations
  - CB before and after pooling
  - Foreign key to Pool

Seed data: 5 routes (R001-R005) from KPIs dataset with R001 as baseline.

## Design System

The UI follows a consistent, professional design language:

- **Colors**:
  - Blue (#2563eb): Primary actions, links, focus states
  - Green (#16a34a): Success states, banking, surplus
  - Red (#dc2626): Error states, deficits, non-compliant
  - Gray: Neutral backgrounds, borders, text
  
- **Typography**: Clean hierarchy with 2xl headings, sm body text
- **Components**: Rounded corners (md/lg), subtle shadows, proper spacing
- **Tables**: Alternating row colors, hover states, responsive
- **Forms**: Consistent input styling with focus rings
- **Badges**: Rounded-full for status indicators
- **Buttons**: Solid colors with hover states and disabled states

## Tech Stack Details

- **Runtime**: Node.js 22.9.0 with ES Modules
- **Package Manager**: pnpm 9.12.3
- **Backend Framework**: Express 4.21.2
- **Frontend Framework**: React 18.3.1
- **Build Tool**: Vite 5.4.21
- **Styling**: Tailwind CSS 3.4.18
- **Database ORM**: Prisma 5.22.0
- **Database**: PostgreSQL (Render serverless)
- **Dev Tools**: 
  - nodemon 3.1.11 (auto-restart server)
  - ts-node/esm (TypeScript execution)
  - concurrently (run multiple commands)
  - cross-env (cross-platform env vars)
  - cors 2.8.5 (CORS middleware)

## Development Notes

- **ESM Setup**: All imports use `.js` extensions even for TypeScript files (ESM requirement)
- **Server Hot Reload**: Uses nodemon + ts-node/esm loader for automatic restarts
- **CORS Configuration**: 
  - Configured via `CORS_ORIGINS` environment variable (comma-separated list)
  - Default: `http://localhost:5173,http://localhost:5174` (Vite picks next available)
  - For production, add your production domain: `CORS_ORIGINS=https://yourdomain.com,http://localhost:5173`
- **Database**: Uses `relationMode = "prisma"` for serverless PostgreSQL compatibility
- **Seed Script**: Runs with `cross-env NODE_OPTIONS=--loader=ts-node/esm`
- **Hexagonal Architecture**: All domain logic in `src/core/` with zero framework dependencies
- **Environment Variables**:
  - Backend reads `PORT` and `CORS_ORIGINS` from `.env`
  - Frontend reads `VITE_API_URL` and `VITE_PORT` from `.env`
  - Vite exposes env vars prefixed with `VITE_` to the client
  - All UI components use `import.meta.env.VITE_API_URL`

## Troubleshooting

### Port Issues

If port 5173 is already in use, Vite will automatically select the next available port (5174, 5175, etc.). Check the terminal output to see which port was selected.

To force a strict port:

```ts
// vite.config.ts
export default defineConfig({
  server: { port: 5173, strictPort: true }
})
```

### Database Connection Issues

For Prisma connection issues with Render PostgreSQL:

- Ensure you use the **external connection URL** from Render dashboard (not internal)
- The URL should include `?sslmode=require` for secure connections
- Format: `postgresql://user:password@host/database?sslmode=require`

### Tailwind Not Working

If Tailwind styles aren't applying:

1. Verify `src/client/index.css` contains the Tailwind directives
2. Check that `main.tsx` imports `./index.css`
3. Ensure `tailwind.config.cjs` includes `./index.html` and `./src/**/*.{js,ts,jsx,tsx}` in content array
4. Restart the Vite dev server

### CORS Errors

If you see CORS errors in browser console:

- Ensure backend server is running on the configured PORT
- Verify `CORS_ORIGINS` in `.env` includes the frontend URL (e.g., `http://localhost:5173`)
- Check that the CORS middleware is configured in `src/infrastructure/server/index.ts`
- For production, add your production domain to `CORS_ORIGINS`
- Check that the frontend port matches the CORS origins (5173 or 5174)

### ESM Import Errors

If you see "Cannot find module" errors:

- All TypeScript imports must use `.js` extensions (even for `.ts` files)
- Example: `import { Route } from './Route.js'`
- This is a requirement for Node.js ESM modules

## Project Status

✅ **Completed**:

- Full hexagonal architecture implementation
- All 7 use cases with business logic
- All 4 repository implementations
- All 4 HTTP routers with endpoints
- Complete React frontend with 4 tabs
- Database schema and seeding
- CORS configuration
- Clean, consistent UI design

🚀 **Ready for**:

- Deployment to production
- Adding unit tests
- Adding integration tests
- Performance optimization
- Additional features (reports, analytics, etc.)

## License

This project is part of a coding assignment and is not licensed for public use.
