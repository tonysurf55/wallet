import app from "./app";
import prisma from "./utils/prisma";

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

async function main() {
  try {
    await prisma.$connect();
    console.log("✅ Database connected");

    app.listen(PORT, () => {
      console.log(`🚀 PayPlus Wallet API running on http://localhost:${PORT}`);
      console.log(`   Environment: ${process.env.NODE_ENV ?? "development"}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    await prisma.$disconnect();
    process.exit(1);
  }
}

main();
