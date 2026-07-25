# Review Log

## Date: 2026-07-25 (Phase 13: Architecture Refactor)

### Problem (Code Smell)
1. MockPersonRepository used `readFileSync` from Node.js `fs` module (violates runtime-agnostic requirement)
2. Mock data lived inside `src/data/` (mixed with source code)
3. seed.ts also used `readFileSync` (Node.js dependency)
4. No way to switch between Mock and Postgres without editing code

### Solution
1. **Moved mock data** to `data/mock-data.json` (outside src/, same level as source)
2. **MockPersonRepository** now uses ESM `import ... with { type: "json" }` (no fs dependency)
3. **seed.ts** uses ESM JSON import (no fs dependency)
4. **server.ts** supports `DATA_SOURCE` environment variable:
   - `DATA_SOURCE=mock` -> MockPersonRepository
   - `DATA_SOURCE=postgres` (default) -> PostgresPersonRepository

### Architecture After Refactor
```
data/mock-data.json           <- External data (not in src/)
    |
    +-- seed.ts               <- Seeds PostgreSQL (ESM import, no fs)
    |
    +-- MockPersonRepository  <- ESM import JSON (no fs, runtime-agnostic)
    |       |
    |       +-- PersonRepository interface
    |               |
    +-- PostgresPersonRepository <- pg library
            |
            +-- PersonRepository interface
                    |
                    server.ts (DATA_SOURCE=mock|postgres)
```

### Verified
- Mock mode: DATA_SOURCE=mock serves 35 records from JSON
- Postgres mode: DATA_SOURCE=postgres serves 35 records from DB
- seed.ts seeds PostgreSQL without fs dependency
- No Node.js-specific APIs in data access layer (except pg driver)
- All TypeScript, no .js/.py files
