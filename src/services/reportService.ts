import { prisma } from "@/lib/prisma";
import { getMonthKey, formatMonth } from "@/lib/utils";
import type { ReportData } from "@/types";

export async function getReportData(): Promise<ReportData> {
  const [allTransactions, top10Expenses] = await Promise.all([
    prisma.transaction.findMany({
      include: { category: true },
      orderBy: { date: "asc" },
    }),
    prisma.transaction.findMany({
      where: { type: "expense" },
      include: { category: true },
      orderBy: { amount: "desc" },
      take: 10,
    }),
  ]);

  // Balance por mes
  const monthMap = new Map<string, { income: number; expense: number; date: Date }>();
  for (const tx of allTransactions) {
    const key = getMonthKey(new Date(tx.date));
    const existing = monthMap.get(key);
    if (existing) {
      if (tx.type === "income") existing.income += Number(tx.amount);
      else existing.expense += Number(tx.amount);
    } else {
      monthMap.set(key, {
        income: tx.type === "income" ? Number(tx.amount) : 0,
        expense: tx.type === "expense" ? Number(tx.amount) : 0,
        date: new Date(tx.date),
      });
    }
  }

  let accumulated = 0;
  const balanceByMonth = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => {
      accumulated += v.income - v.expense;
      return {
        month: formatMonth(v.date),
        income: v.income,
        expense: v.expense,
        balance: accumulated,
      };
    });

  // Categoría con más gasto
  const expenseByCat = new Map<string, { name: string; color: string; total: number }>();
  for (const tx of allTransactions.filter((t) => t.type === "expense")) {
    const existing = expenseByCat.get(tx.categoryId);
    if (existing) {
      existing.total += Number(tx.amount);
    } else {
      expenseByCat.set(tx.categoryId, {
        name: tx.category.name,
        color: tx.category.color,
        total: Number(tx.amount),
      });
    }
  }

  const sortedCats = Array.from(expenseByCat.values()).sort((a, b) => b.total - a.total);
  const topExpenseCategory = sortedCats[0] ?? null;

  // Promedios mensuales
  const monthCount = monthMap.size || 1;
  const totalIncome = Array.from(monthMap.values()).reduce((s, v) => s + v.income, 0);
  const totalExpense = Array.from(monthMap.values()).reduce((s, v) => s + v.expense, 0);

  return {
    topExpenseCategory,
    avgMonthlyExpenses: totalExpense / monthCount,
    avgMonthlyIncome: totalIncome / monthCount,
    balanceByMonth,
    top10Expenses: top10Expenses.map((t) => ({
      ...t,
      amount: Number(t.amount),
      date: new Date(t.date),
    })),
  };
}
