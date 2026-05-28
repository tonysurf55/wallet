# PayPlus Wallet — Transaction Processing System

A backend REST API for managing digital wallets, merchants, transactions, and an immutable financial ledger. Built with Node.js, TypeScript, Express, Prisma, and PostgreSQL.

---

## Features

- **Wallet management** — create wallets, track balances, activate/deactivate
- **Merchant management** — create and manage merchant accounts
- **Charge & Refund processing** — safe transaction lifecycle with declined states
- **Concurrency safety** — row-level locking via `SELECT FOR UPDATE` prevents double-spends
- **Idempotency** — duplicate `clientRequestId` values are rejected, never double-processed
- **Immutable ledger** — append-only financial audit trail for every successful operation
- **Structured error responses** — consistent JSON error format across all endpoints
- **Integer minor units** — all amounts stored as `BIGINT` (e.g. `10050` = `100.50 ILS`) to avoid floating-point issues

---

## Tech Stack

| Component  | Technology |
| ---------- | ---------- |
| Runtime    | Node.js    |
| Language   | TypeScript |
| Framework  | Express    |
| ORM        | Prisma     |
| Database   | PostgreSQL |
| Validation | Zod        |
| IDs        | UUID       |

---

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and set your `DATABASE_URL`:

```
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/payplus_wallet"
```

### 3. Run the database migration

Prisma migrations:

```bash
npx prisma migrate dev --name init
```

### 4. Generate Prisma client

```bash
npm run prisma:generate
```

### 5. Start the server

```bash
# Development (with hot reload)
npm run dev

# Production
npm run build && npm start
```

The API will be available at `http://localhost:3000`.

---

## API Reference

### Health

```
GET /health
```

---

### Wallets

| Method | Endpoint                          | Description          |
| ------ | --------------------------------- | -------------------- |
| POST   | `/api/wallets`                    | Create a wallet      |
| GET    | `/api/wallets`                    | List all wallets     |
| GET    | `/api/wallets/:id`                | Get wallet by ID     |
| PATCH  | `/api/wallets/:id/status`         | Update wallet status |
| GET    | `/api/wallets/:id/ledger-entries` | Get wallet ledger    |

**Create wallet request body:**

```json
{
  "ownerName": "Alice",
  "currency": "ILS",
  "initialBalance": 50000
}
```

> All amounts are in **integer minor units** (e.g. `50000` = `500.00 ILS`)

---

### Merchants

| Method | Endpoint                    | Description            |
| ------ | --------------------------- | ---------------------- |
| POST   | `/api/merchants`            | Create a merchant      |
| GET    | `/api/merchants`            | List all merchants     |
| GET    | `/api/merchants/:id`        | Get merchant by ID     |
| PATCH  | `/api/merchants/:id/status` | Update merchant status |

---

### Transactions

| Method | Endpoint                               | Description            |
| ------ | -------------------------------------- | ---------------------- |
| POST   | `/api/transactions/charge`             | Process a charge       |
| POST   | `/api/transactions/refund`             | Process a refund       |
| GET    | `/api/transactions`                    | List transactions      |
| GET    | `/api/transactions/:id`                | Get transaction by ID  |
| GET    | `/api/transactions/:id/ledger-entries` | Get transaction ledger |

**Charge request body:**

```json
{
  "walletId": "uuid",
  "merchantId": "uuid",
  "amount": 1500,
  "currency": "ILS",
  "clientRequestId": "unique-request-id-001"
}
```

**Refund request body:**

```json
{
  "originalTransactionId": "uuid",
  "amount": 1500,
  "clientRequestId": "unique-request-id-002"
}
```

**List transactions — optional query filters:**

```
GET /api/transactions?walletId=uuid&merchantId=uuid
```

---

## Error Format

All errors follow a consistent structure:

```json
{
  "error": {
    "code": "insufficient_funds",
    "message": "Wallet does not have enough available balance",
    "status": 409,
    "details": {
      "wallet_id": "...",
      "available_balance": "5000",
      "requested_amount": "12050"
    }
  }
}
```

### Error Codes

| Code                    | HTTP | Description                    |
| ----------------------- | ---- | ------------------------------ |
| `validation_error`      | 400  | Invalid request payload        |
| `not_found`             | 404  | Resource not found             |
| `insufficient_funds`    | 409  | Wallet balance too low         |
| `inactive_wallet`       | 409  | Wallet is INACTIVE             |
| `inactive_merchant`     | 409  | Merchant is INACTIVE           |
| `duplicate_request`     | 409  | clientRequestId already used   |
| `refund_not_eligible`   | 409  | Cannot refund this transaction |
| `internal_server_error` | 500  | Unexpected server error        |

---

## Money Handling

All monetary values are stored and transmitted as **integer minor units**:

| Display    | API value |
| ---------- | --------- |
| 100.50 ILS | `10050`   |
| 1.00 ILS   | `100`     |
| 0.01 ILS   | `1`       |

This avoids floating-point precision issues that are common in financial software.

---

## Concurrency & Safety

The charge flow uses database-level row locking:

```sql
BEGIN;
SELECT * FROM wallets WHERE id = $1 FOR UPDATE;
-- check balance, deduct, create records
COMMIT;
```

This ensures two simultaneous charge requests competing for the same wallet balance cannot both succeed when only one has sufficient funds.

---

## Idempotency

Every transaction request requires a `clientRequestId`. If a request is retried (due to network failure, timeout, etc.) with the same `clientRequestId`, the existing transaction is returned rather than creating a duplicate.

---

## Project Structure

```
src/
├── index.ts                    # Entry point
├── app.ts                      # Express app setup
├── controllers/
│   ├── wallet.controller.ts
│   ├── merchant.controller.ts
│   ├── transaction.controller.ts
│   └── ledger.controller.ts
├── services/
│   ├── wallet.service.ts
│   ├── merchant.service.ts
│   ├── transaction.service.ts  # Core charge/refund logic
│   └── ledger.service.ts
├── routes/
│   ├── wallet.routes.ts
│   ├── merchant.routes.ts
│   └── transaction.routes.ts
├── middleware/
│   └── errorHandler.ts
├── validators/
│   └── schemas.ts              # Zod schemas
├── errors/
│   └── AppError.ts             # Custom error classes
└── utils/
    └── prisma.ts               # Prisma client singleton

prisma/
├── schema.prisma               # Prisma schema
└── migration.sql               # Raw SQL migration
```

---

## Design Decisions

**Why BIGINT for amounts?** Floating-point arithmetic is unsafe for financial calculations. Storing minor units as integers guarantees exact arithmetic at the database level.

**Why row-level locking instead of optimistic concurrency?** For a wallet balance, pessimistic locking via `SELECT FOR UPDATE` is simpler to reason about and eliminates the retry loop that optimistic locking requires under contention.

**Why store DECLINED transactions?** This provides a full audit trail — you can see why a transaction failed. It also allows idempotency to work correctly on declined results.

**Why an immutable ledger separate from transactions?** The ledger is the source of truth for balance history. Transactions track the business intent; ledger entries track the financial effect.

---

## Future Improvements

- Authentication & authorization (JWT / API keys)
- Rate limiting
- Docker Compose setup
- Automated test suite (unit + integration)
- OpenAPI / Swagger documentation
- Event-driven architecture (webhooks on transaction events)
- Monitoring & observability (metrics, tracing)
- Multi-currency conversion support
