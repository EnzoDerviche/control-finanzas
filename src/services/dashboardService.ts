import { prisma } from "@/lib/prisma";
import { getMonthKey, formatMonth } from "@/lib/utils";
import type { ExpenseByCategory, MonthlyData, DashboardStats } from "@/types";

export async function getDashboardStats(): Promise<DashboardStats> {
  const [incomeAgg, expenseAgg, transactionCount] = await Promise.all([
    prisma.transaction.aggregate({
      where: { type: "income" },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: { type: "expense" },
      _sum: { amount: true },
    }),
    prisma.transaction.count(),
  ]);

  const totalIncome = Number(incomeAgg._sum.amount ?? 0);
  const totalExpense = Number(expenseAgg._sum.amount ?? 0);

  return {
    totalBalance: totalIncome - totalExpense,
    totalIncome,
    totalExpense,
    transactionCount,
  };
}

export async function getExpensesByCategory(): Promise<ExpenseByCategory[]> {
  const expenses = await prisma.transaction.findMany({
    where: { type: "expense" },
    include: { category: true },
  });

  const totalExpense = expenses.reduce((sum: number, t) => sum + Number(t.amount), 0);

  const grouped = new Map<string, { name: string; color: string; total: number }>();
  for (const expense of expenses) {
    const existing = grouped.get(expense.categoryId);
    if (existing) {
      existing.total += Number(expense.amount);
    } else {
      grouped.set(expense.categoryId, {
        name: expense.category.name,
        color: expense.category.color,
        total: Number(expense.amount),
      });
    }
  }

  return Array.from(grouped.entries())
    .map(([categoryId, { name, color, total }]) => ({
      categoryId,
      categoryName: name,
      color,
      total,
      percentage: totalExpense > 0 ? (total / totalExpense) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

export async function getMonthlyData(months = 6): Promise<MonthlyData[]> {
  const since = new Date();
  since.setMonth(since.getMonth() - months + 1);
  since.setDate(1);
  since.setHours(0, 0, 0, 0);

  const transactions = await prisma.transaction.findMany({
    where: { date: { gte: since } },
    select: { type: true, amount: true, date: true },
    orderBy: { date: "asc" },
  });

  const monthMap = new Map<string, { income: number; expense: number; date: Date }>();

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    d.setDate(1);
    const key = getMonthKey(d);
    monthMap.set(key, { income: 0, expense: 0, date: new Date(d) });
  }

  for (const t of transactions) {
    const key = getMonthKey(new Date(t.date));
    const entry = monthMap.get(key);
    if (entry) {
      if (t.type === "income") entry.income += Number(t.amount);
      else entry.expense += Number(t.amount);
    }
  }

  let accumulated = 0;
  return Array.from(monthMap.entries()).map(([, v]) => {
    accumulated += v.income - v.expense;
    return {
      month: formatMonth(v.date),
      income: v.income,
      expense: v.expense,
      balance: accumulated,
    };
  });
}
