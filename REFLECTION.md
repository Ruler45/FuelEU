# Reflection: Building FuelEU with AI Agents

## What I Learned Using AI Agents

Working with GitHub Copilot on this full-stack FuelEU Maritime compliance platform revealed both the immense power and inherent limitations of AI-assisted development. The most valuable insight was understanding that AI agents excel at **pattern recognition and boilerplate generation**, but require **human oversight for architectural decisions and domain understanding**.

The hexagonal architecture implementation was a perfect example. Copilot instantly understood the ports-and-adapters pattern and generated clean separation between core domain logic, application use cases, and infrastructure adapters. It maintained consistency across all four repositories (Route, Compliance, Bank, Pool) without me needing to repeat the pattern manually. This demonstrated that AI agents can be **consistency enforcers** - once they grasp a pattern, they apply it uniformly throughout the codebase.

However, the agent's limitations became apparent during the ESM configuration phase. It initially suggested `ts-node-dev` without recognizing the module system incompatibility, leading to loading errors. Only after multiple iterations did we arrive at the correct `nodemon + ts-node/esm` setup. This taught me that **AI agents lack real-time execution context** - they can't "feel" the pain of broken imports the way a developer running the code can.

The most profound learning came during the UI design iterations. When I asked for "improvements," Copilot added excessive gradients, oversized icons, and cluttered layouts - typical of training data from flashy UI libraries. But when I explicitly stated "clean, professional, minimal design," it immediately pivoted to a sophisticated, restrained aesthetic. This revealed that **AI agents need explicit design constraints**, not vague directives like "make it better."

The database schema generation showcased AI's ability to understand complex business rules. After reading the FuelEU Maritime regulations (Article 19, 20, 21), Copilot correctly modeled compliance balances, banking entries, and pooling relationships with proper foreign keys and indexes. It even understood that `relationMode = "prisma"` was needed for serverless PostgreSQL - knowledge that would have taken me debugging time to discover. This demonstrated that AI agents can **internalize domain knowledge from documentation** effectively.

## Efficiency Gains vs Manual Coding

The efficiency gains were substantial but unevenly distributed across different task types:

**Massive Time Savings (80-90% faster):**
- **Boilerplate Code**: Repository implementations, Express routers, and TypeScript interfaces that followed established patterns were generated in seconds vs. 30-60 minutes manually
- **Environment Configuration**: Externalizing PORT, VITE_PORT, VITE_API_URL, and CORS_ORIGINS with proper TypeScript types would have been tedious manual work taking 2-3 hours; Copilot did it in 10 minutes
- **CRUD Operations**: The banking and pooling endpoints with validation logic were generated complete with error handling in ~15 minutes vs. 1-2 hours of manual coding

**Moderate Time Savings (50-60% faster):**
- **Frontend Components**: The four tabs (Routes, Compare, Banking, Pooling) were scaffolded quickly, but required significant refinement for API response structure matching and state management
- **Database Schema**: While Copilot generated the Prisma schema rapidly, I still needed to verify business logic correctness, add indexes, and configure serverless compatibility
- **TypeScript Configuration**: AI suggested configurations but I had to validate ESM compatibility, tsconfig settings, and module resolution strategies

**Minimal Time Savings (20-30% faster):**
- **Debugging ESM Issues**: The agent suggested fixes, but I spent significant time testing different loader configurations, verifying import extensions, and troubleshooting module errors
- **Tailwind CSS Fix**: Downgrading from v4 to v3, creating missing files, and fixing vite.config.ts required trial-and-error debugging despite AI suggestions
- **Design Refinement**: Multiple iterations were needed to achieve the desired aesthetic, with the agent initially making things worse before better

**Where Manual Coding Would Have Been Faster:**
- **Initial Tailwind Setup**: The agent's v4 assumption cost more time than manually reading Tailwind docs
- **Over-Design Phase**: The excessive styling had to be completely undone, wasting ~30 minutes

**Overall Project Timeline:**
- **With AI Agent**: ~6-8 hours (architecture setup, implementation, debugging, refinement)
- **Manual Estimate**: ~20-25 hours (researching patterns, writing boilerplate, testing, documentation)
- **Net Efficiency Gain**: ~65-70% time reduction

The key insight is that **AI agents compress the "easy" work dramatically** (boilerplate, repetitive patterns) but only **moderately accelerate the "hard" work** (debugging, architectural decisions, design taste). The efficiency curve is not linear - you get huge gains on routine tasks but still need human expertise for complex problems.

## Improvements I'd Make Next Time

### 1. **Establish Design System First**
Next time, I would create a `design-system.md` file upfront with explicit rules:
- Color palette (primary, secondary, accent, neutral)
- Typography scale (h1-h6, body, small)
- Spacing system (4px, 8px, 16px, 24px, 32px)
- Component patterns (buttons, cards, forms, tables)

This would prevent the "UI over-design" phase where Copilot added excessive styling because it lacked constraints. **AI agents need guardrails, not creative freedom** in design.

### 2. **Create a `.copilot-rules` File**
I'd document project-specific conventions in a file that Copilot could reference:
```
- Always use .js extensions for ESM imports
- Use Tailwind v3.4.x, not v4
- Environment variables must be in .env and .env.example
- All repositories must implement the Repository port interface
- API responses must match the defined TypeScript interfaces
```

This would reduce iterations where the agent made assumptions contrary to project standards.

### 3. **Test-Driven Development with AI**
Instead of generating implementations first, I'd have Copilot generate **test cases first**:
- Write test for `CalculateComplianceBalanceUseCase`
- Generate implementation to pass the test
- Verify business logic correctness immediately

This would catch errors like the CompareTab API response mismatch earlier. **AI agents + TDD = faster validation loop**.

### 4. **Incremental Context Building**
Rather than dumping the entire Notion document at once, I'd feed requirements incrementally:
- Day 1: Core domain entities only
- Day 2: Use cases with business rules
- Day 3: Adapters and infrastructure
- Day 4: Frontend UI

This would allow the agent to build deeper context at each layer instead of trying to understand everything simultaneously. **AI agents work better with focused context than broad overview**.

### 5. **Explicit Technology Versioning**
I'd specify exact versions upfront to prevent compatibility issues:
- "Use Tailwind CSS 3.4.18, not v4"
- "Use nodemon with ts-node/esm, not ts-node-dev"
- "Use Prisma 5.22.0 with relationMode: prisma"

This would eliminate the debugging cycles caused by version assumptions. **AI agents need version constraints to avoid outdated patterns**.

### 6. **Parallel Development Streams**
I'd leverage Copilot's ability to generate multiple solutions simultaneously:
- Ask for 2-3 different CORS configuration approaches
- Compare pros/cons of each
- Choose the best for this project's needs

Instead of accepting the first suggestion, **AI agents should be prompted for alternatives** to explore the solution space.

### 7. **Documentation-First Approach**
I'd have Copilot write README sections **before** implementing features:
- Document `/banking/bank` endpoint specification
- Generate implementation matching the spec
- Verify implementation matches documentation

This would prevent the mismatch where the API returned `percentDiff` but the frontend expected `percentageDifference`. **AI agents are better at matching specs than inventing conventions**.

### 8. **Automated Validation Pipeline**
I'd create a `validation.sh` script that runs after each AI generation:
```bash
#!/bin/bash
pnpm run typecheck    # TypeScript compilation
pnpm run lint         # ESLint validation
pnpm run test         # Unit tests
pnpm run build        # Production build
```

This would catch ESM import issues, type errors, and breaking changes immediately. **AI agents need immediate feedback loops to learn from mistakes**.

### 9. **Domain Expert Review**
For business logic like GHG intensity calculations and compliance balance formulas, I'd:
- Generate implementation with Copilot
- Have domain expert (or myself with regulations open) verify correctness
- Document assumptions in code comments

AI can't validate business requirements - only humans can. **AI agents excel at "how" but need humans for "what"**.

### 10. **Commit Strategy**
I'd adopt a more granular commit strategy:
- Commit after each working feature (not bulk commits)
- Use conventional commits (feat:, fix:, refactor:)
- Tag commits with `[AI-generated]` or `[Human-refined]`

This would create a clear audit trail showing where AI added value vs. where human intervention was critical. **AI agent history is valuable learning data**.

---

## Final Thoughts

Building FuelEU with AI agents felt like **pair programming with an incredibly fast junior developer** who knows every framework but lacks judgment about when to use them. The agent excelled at translating requirements into code but needed constant guidance on architectural decisions, design taste, and debugging strategy.

The future of AI-assisted development isn't about replacing developers - it's about **amplifying human expertise**. I spent less time writing boilerplate and more time thinking about hexagonal architecture, domain modeling, and user experience. That's a worthwhile trade-off.

The key lesson: **AI agents are tools, not teammates**. They need clear instructions, immediate feedback, and human oversight. Used correctly, they can compress weeks of work into days. Used carelessly, they'll generate technically correct but architecturally flawed code that takes longer to fix than it would have taken to write manually.

For the next project, I'll come prepared with design systems, explicit constraints, and validation pipelines. The agent's speed is only valuable if it's moving in the right direction.
