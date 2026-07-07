import "dotenv/config";
import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const LOCAL_URL = process.env.DATABASE_URL;
const SUPABASE_URL = process.env.SUPABASE_DATABASE_URL;
const SUPABASE_DIRECT_URL =
  process.env.SUPABASE_DIRECT_URL ?? process.env.SUPABASE_DATABASE_URL;

function createClient(connectionString: string) {
  const pool = new Pool({ connectionString });
  return new PrismaClient({ adapter: new PrismaPg(pool) });
}

async function countAll(prisma: PrismaClient) {
  const [categories, transactions, cards, charges, budgets] = await Promise.all([
    prisma.category.count(),
    prisma.transaction.count(),
    prisma.creditCard.count(),
    prisma.creditCardCharge.count(),
    prisma.creditCardBudget.count(),
  ]);
  return { categories, transactions, cards, charges, budgets };
}

async function clearTarget(prisma: PrismaClient) {
  await prisma.creditCardCharge.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.creditCardBudget.deleteMany();
  await prisma.creditCard.deleteMany();
  await prisma.category.deleteMany();
}

async function copyData(local: PrismaClient, remote: PrismaClient) {
  const categories = await local.category.findMany();
  const cards = await local.creditCard.findMany();
  const transactions = await local.transaction.findMany();
  const charges = await local.creditCardCharge.findMany();
  const budgets = await local.creditCardBudget.findMany();

  if (categories.length > 0) {
    await remote.category.createMany({ data: categories });
  }
  if (cards.length > 0) {
    await remote.creditCard.createMany({ data: cards });
  }
  if (transactions.length > 0) {
    await remote.transaction.createMany({ data: transactions });
  }
  if (charges.length > 0) {
    await remote.creditCardCharge.createMany({ data: charges });
  }
  if (budgets.length > 0) {
    await remote.creditCardBudget.createMany({ data: budgets });
  }
}

async function main() {
  if (!LOCAL_URL) {
    throw new Error("Falta DATABASE_URL (base local) en .env");
  }
  if (!SUPABASE_URL) {
    throw new Error(
      "Falta SUPABASE_DATABASE_URL en .env. Obtenela en Supabase → Project Settings → Database → Connection string (URI). Para db push usá también SUPABASE_DIRECT_URL (conexión directa, puerto 5432)."
    );
  }

  console.log("1/3 Sincronizando schema en Supabase...");
  execSync("npx prisma db push", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: SUPABASE_DIRECT_URL },
  });

  const local = createClient(LOCAL_URL);
  const remote = createClient(SUPABASE_DIRECT_URL!);

  try {
    console.log("\n2/3 Leyendo datos locales...");
    const before = await countAll(local);
    console.log("   Local:", before);

    console.log("\n3/3 Copiando datos a Supabase...");
    await clearTarget(remote);
    await copyData(local, remote);

    const after = await countAll(remote);
    console.log("   Supabase:", after);

    const ok =
      before.categories === after.categories &&
      before.transactions === after.transactions &&
      before.cards === after.cards &&
      before.charges === after.charges &&
      before.budgets === after.budgets;

    if (!ok) {
      throw new Error("Los conteos no coinciden tras la migración");
    }

    console.log("\nMigración completada.");
    console.log(
      "Opcional: cambiá DATABASE_URL en .env por SUPABASE_DATABASE_URL para usar Supabase en la app."
    );
  } finally {
    await local.$disconnect();
    await remote.$disconnect();
  }
}

main().catch((err) => {
  console.error("\nError:", err instanceof Error ? err.message : err);
  process.exit(1);
});
