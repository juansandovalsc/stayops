# StayOps

Guest operations service for multi-building short-term rental operators:
identity verification, check-in readiness, deposit collection, and a
partner-facing approval report. One shared approval flow feeds both the
guest side and the building side.

## Quickstart

```bash
npm install
npm test        # jest
npm run dev     # http server on :3000
```

## What's here

| Area | Path | Purpose |
|---|---|---|
| Verification | `src/verification/` | Records identity-provider outcomes, computes check-in readiness |
| Partner portal | `src/portal/` | Building-facing report: who can check in, who is stuck |
| Payments | `src/payments/` | Deposit capture via the payment provider + provider webhook |
| Domain | `src/domain/` | Approval lifecycle, reservations, Result type |
| Store | `src/store/db.ts` | In-memory store seeded with three buildings (stand-in for Postgres) |

## API

- `POST /reservations/:id/verification` — record a verification outcome (`clear | flagged | review | expired`)
- `GET /reservations/:id/readiness` — is this guest ready to check in, and if not, why
- `GET /portal/buildings/:id/approvals` — front-desk approval report for a building
- `POST /webhooks/payments` — payment-provider event callbacks (deposit lifecycle)

## Conventions

Services return `Result<T>` (`src/domain/result.ts`); controllers translate
through `sendResult` (`src/lib/http.ts`) so error-to-HTTP mapping lives in one
place. Structured logs go through `src/lib/logger.ts`.
