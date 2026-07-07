import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pool: Pool | undefined;
};

function isStaleClient(client: PrismaClient) {
  return !("creditCard" in client);
}

function getConnectionString() {
  return (
    process.env.DATABASE_URL ??
    process.env.SUPABASE_DIRECT_URL ??
    process.env.SUPABASE_DATABASE_URL
  );
}

function getPool() {
  if (!globalForPrisma.pool) {
    const connectionString = getConnectionString();
    globalForPrisma.pool = new Pool({
      connectionString,
      ssl: connectionString?.includes("supabase.co")
        ? { rejectUnauthorized: false }
        : undefined,
    });
  }
  return globalForPrisma.pool;
}

function createPrismaClient() {
  const adapter = new PrismaPg(getPool());
  return new PrismaClient({ adapter });
}

function getPrismaClient() {
  const stale = globalForPrisma.prisma;
  if (
    process.env.NODE_ENV !== "production" &&
    stale &&
    isStaleClient(stale)
  ) {
    globalForPrisma.pool?.end().catch(() => {});
    globalForPrisma.prisma = undefined;
    globalForPrisma.pool = undefined;
  }

  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient();
  }

  return globalForPrisma.prisma;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrismaClient();
    const value = client[prop as keyof PrismaClient];
    if (typeof value === "function") {
      return (value as (...args: unknown[]) => unknown).bind(client);
    }
    return value;
  },
});

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = getPrismaClient();
}
