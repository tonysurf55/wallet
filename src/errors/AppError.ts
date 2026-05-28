export class AppError extends Error {
  public readonly code: string;
  public readonly status: number;
  public readonly details?: Record<string, unknown>;

  constructor(
    code: string,
    message: string,
    status: number,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id: string) {
    super("not_found", `${resource} with id '${id}' not found`, 404, { id });
  }
}

export class InsufficientFundsError extends AppError {
  constructor(walletId: string, available: bigint, requested: bigint) {
    super(
      "insufficient_funds",
      "Wallet does not have enough available balance",
      409,
      {
        wallet_id: walletId,
        available_balance: available.toString(),
        requested_amount: requested.toString(),
      },
    );
  }
}

export class InactiveWalletError extends AppError {
  constructor(walletId: string) {
    super(
      "inactive_wallet",
      "Wallet is inactive and cannot process transactions",
      409,
      {
        wallet_id: walletId,
      },
    );
  }
}

export class InactiveMerchantError extends AppError {
  constructor(merchantId: string) {
    super(
      "inactive_merchant",
      "Merchant is inactive and cannot process transactions",
      409,
      {
        merchant_id: merchantId,
      },
    );
  }
}

export class DuplicateRequestError extends AppError {
  constructor(clientRequestId: string) {
    super(
      "duplicate_request",
      "A transaction with this clientRequestId already exists",
      409,
      {
        client_request_id: clientRequestId,
      },
    );
  }
}

export class RefundNotEligibleError extends AppError {
  constructor(reason: string, details?: Record<string, unknown>) {
    super("refund_not_eligible", reason, 409, details);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super("validation_error", message, 400, details);
  }
}
