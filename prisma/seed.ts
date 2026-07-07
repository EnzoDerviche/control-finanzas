import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { subMonths } from "date-fns";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const categories = [
  { name: "Sueldo", color: "#22c55e", icon: "Briefcase" },
  { name: "Freelance", color: "#3b82f6", icon: "Laptop" },
  { name: "Comida", color: "#f97316", icon: "UtensilsCrossed" },
  { name: "Transporte", color: "#8b5cf6", icon: "Car" },
  { name: "Hogar", color: "#ec4899", icon: "Home" },
  { name: "Salud", color: "#ef4444", icon: "HeartPulse" },
  { name: "Ocio", color: "#eab308", icon: "Gamepad2" },
  { name: "Impuestos", color: "#64748b", icon: "Receipt" },
];

async function main() {
  console.log("Seeding database...");

  await prisma.transaction.deleteMany();
  await prisma.category.deleteMany();

  const createdCategories = await Promise.all(
    categories.map((cat) => prisma.category.create({ data: cat }))
  );

  const categoryMap = Object.fromEntries(
    createdCategories.map((c) => [c.name, c.id])
  );

  const transactions: Array<{
    type: "income" | "expense";
    amount: number;
    description: string;
    date: Date;
    categoryId: string;
  }> = [];

  for (let month = 5; month >= 0; month--) {
    const base = subMonths(new Date(), month);

    transactions.push(
      {
        type: "income",
        amount: 350000,
        description: "Sueldo mensual",
        date: new Date(base.getFullYear(), base.getMonth(), 5),
        categoryId: categoryMap["Sueldo"],
      },
      {
        type: "income",
        amount: Math.floor(Math.random() * 50000) + 30000,
        description: "Proyecto freelance",
        date: new Date(base.getFullYear(), base.getMonth(), 15),
        categoryId: categoryMap["Freelance"],
      },
      {
        type: "expense",
        amount: Math.floor(Math.random() * 20000) + 40000,
        description: "Supermercado mensual",
        date: new Date(base.getFullYear(), base.getMonth(), 8),
        categoryId: categoryMap["Comida"],
      },
      {
        type: "expense",
        amount: Math.floor(Math.random() * 5000) + 8000,
        description: "Combustible",
        date: new Date(base.getFullYear(), base.getMonth(), 12),
        categoryId: categoryMap["Transporte"],
      },
      {
        type: "expense",
        amount: Math.floor(Math.random() * 10000) + 25000,
        description: "Alquiler y expensas",
        date: new Date(base.getFullYear(), base.getMonth(), 1),
        categoryId: categoryMap["Hogar"],
      },
      {
        type: "expense",
        amount: Math.floor(Math.random() * 8000) + 5000,
        description: "Medicamentos y consultas",
        date: new Date(base.getFullYear(), base.getMonth(), 20),
        categoryId: categoryMap["Salud"],
      },
      {
        type: "expense",
        amount: Math.floor(Math.random() * 10000) + 5000,
        description: "Entretenimiento",
        date: new Date(base.getFullYear(), base.getMonth(), 25),
        categoryId: categoryMap["Ocio"],
      },
      {
        type: "expense",
        amount: Math.floor(Math.random() * 15000) + 20000,
        description: "Impuestos mensuales",
        date: new Date(base.getFullYear(), base.getMonth(), 10),
        categoryId: categoryMap["Impuestos"],
      }
    );
  }

  await prisma.transaction.createMany({ data: transactions });

  console.log(`✅ Seed completado: ${createdCategories.length} categorías y ${transactions.length} transacciones creadas.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
