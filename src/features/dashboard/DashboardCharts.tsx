"use client";

import { ExpensesByCategoryChart } from "@/components/charts/ExpensesByCategoryChart";
import { IncomeVsExpenseChart } from "@/components/charts/IncomeVsExpenseChart";
import { MonthlyEvolutionChart } from "@/components/charts/MonthlyEvolutionChart";
import { AccumulatedBalanceChart } from "@/components/charts/AccumulatedBalanceChart";
import type { ExpenseByCategory, MonthlyData } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

interface Props {
  expensesByCategory: ExpenseByCategory[];
  monthlyData: MonthlyData[];
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">{title}</h3>
      {children}
    </div>
  );
}

export function DashboardCharts({ expensesByCategory, monthlyData }: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <ChartCard title="Gastos por Categoría">
        <ExpensesByCategoryChart data={expensesByCategory} />
      </ChartCard>
      <ChartCard title="Ingresos vs Gastos">
        <IncomeVsExpenseChart data={monthlyData} />
      </ChartCard>
      <ChartCard title="Evolución Mensual">
        <MonthlyEvolutionChart data={monthlyData} />
      </ChartCard>
      <ChartCard title="Balance Acumulado">
        <AccumulatedBalanceChart data={monthlyData} />
      </ChartCard>
    </div>
  );
}

export function DashboardChartsSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
          <Skeleton className="h-4 w-40 mb-4" />
          <Skeleton className="h-64 w-full" />
        </div>
      ))}
    </div>
  );
}
