import express from "express";
import walletRoutes from "./routes/wallet.routes";
import merchantRoutes from "./routes/merchant.routes";
import transactionRoutes from "./routes/transaction.routes";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

const app = express();

app.use(express.json());

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Routes
app.use("/api/wallets", walletRoutes);
app.use("/api/merchants", merchantRoutes);
app.use("/api/transactions", transactionRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

export default app;
