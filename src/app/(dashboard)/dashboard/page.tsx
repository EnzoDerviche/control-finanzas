"use client";

import { useEffect, useState } from "react";
import { Wallet, TrendingUp, TrendingDown, Activity } from "lucide-react";
import { StatCard, StatCardSkeleton } from "@/features/dashboard/StatCard";
import { DashboardCharts, DashboardChartsSkeleton } from "@/features/dashboard/DashboardCharts";
import type { DashboardStats, ExpenseByCategory, MonthlyData } from "@/types";

interface DashboardData {
  stats: DashboardStats;
  expensesByCategory: ExpenseByCategory[];
  monthlyData: MonthlyData[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats;

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Resumen general</h2>
        <p className="text-sm text-gray-500 mt-0.5">Vista general de tus finanzas personales</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard
              title="Balance Total"
              value={stats?.totalBalance ?? 0}
              icon={Wallet}
              color="blue"
              subtitle="Ingresos - Gastos"
            />
            <StatCard
              title="Total Ingresos"
              value={stats?.totalIncome ?? 0}
              icon={TrendingUp}
              color="green"
              subtitle="Todos los períodos"
            />
            <StatCard
              title="Total Gastos"
              value={stats?.totalExpense ?? 0}
              icon={TrendingDown}
              color="red"
              subtitle="Todos los períodos"
            />
            <StatCard
              title="Movimientos"
              value={stats?.transactionCount ?? 0}
              icon={Activity}
              color="purple"
              subtitle="Transacciones registradas"
              isCurrency={false}
            />
          </>
        )}
      </div>

      {loading ? (
        <DashboardChartsSkeleton />
      ) : (
        <DashboardCharts
          expensesByCategory={data?.expensesByCategory ?? []}
          monthlyData={data?.monthlyData ?? []}
        />
      )}
    </div>
  );
}
