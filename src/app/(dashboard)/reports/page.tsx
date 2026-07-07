"use client";

import { useEffect, useState } from "react";
import {
  TrendingDown,
  TrendingUp,
  PiggyBank,
  Award,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { AccumulatedBalanceChart } from "@/components/charts/AccumulatedBalanceChart";
import { IncomeVsExpenseChart } from "@/components/charts/IncomeVsExpenseChart";
import { getIconComponent } from "@/lib/iconOptions";
import { formatCurrency, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { ReportData } from "@/types";

function ReportCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{title}</p>
          <p className="text-xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

function ChartSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">{title}</h3>
      {children}
    </div>
  );
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/reports")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Reportes y Análisis</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          Análisis detallado de tus finanzas personales
        </p>
      </div>

      {loading ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-5">
                <Skeleton className="h-4 w-32 mb-3" />
                <Skeleton className="h-6 w-24 mb-2" />
                <Skeleton className="h-3 w-20" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-5">
                <Skeleton className="h-4 w-40 mb-4" />
                <Skeleton className="h-64 w-full" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <ReportCard
              title="Categoría con más gastos"
              value={data?.topExpenseCategory?.name ?? "—"}
              subtitle={
                data?.topExpenseCategory
                  ? formatCurrency(data.topExpenseCategory.total)
                  : "Sin datos"
              }
              icon={Award}
              color="bg-orange-100 text-orange-600"
            />
            <ReportCard
              title="Promedio mensual gastos"
              value={formatCurrency(data?.avgMonthlyExpenses ?? 0)}
              subtitle="Últimos meses registrados"
              icon={TrendingDown}
              color="bg-red-100 text-red-600"
            />
            <ReportCard
              title="Promedio mensual ingresos"
              value={formatCurrency(data?.avgMonthlyIncome ?? 0)}
              subtitle="Últimos meses registrados"
              icon={TrendingUp}
              color="bg-green-100 text-green-600"
            />
            <ReportCard
              title="Balance acumulado"
              value={formatCurrency(
                (data?.balanceByMonth?.at(-1)?.balance) ?? 0
              )}
              subtitle="Total acumulado"
              icon={PiggyBank}
              color="bg-blue-100 text-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartSection title="Balance por Mes">
              <IncomeVsExpenseChart data={data?.balanceByMonth ?? []} />
            </ChartSection>
            <ChartSection title="Balance Acumulado">
              <AccumulatedBalanceChart data={data?.balanceByMonth ?? []} />
            </ChartSection>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700">Top 10 gastos más altos</h3>
            </div>
            {!data?.top10Expenses?.length ? (
              <div className="py-12 text-center text-gray-400 text-sm">
                Sin gastos registrados
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">#</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Fecha</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Categoría</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Descripción</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Monto</th>
                  </tr>
                </thead>
                <tbody>
                  {data.top10Expenses.map((t, i) => {
                    const Icon = getIconComponent(t.category.icon);
                    return (
                      <tr key={t.id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="px-5 py-3 text-gray-400 text-xs">{i + 1}</td>
                        <td className="px-5 py-3 text-gray-500 text-xs whitespace-nowrap">
                          {formatDate(t.date)}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-6 h-6 rounded-md flex items-center justify-center"
                              style={{ backgroundColor: `${t.category.color}20` }}
                            >
                              <Icon className="w-3.5 h-3.5" style={{ color: t.category.color }} />
                            </div>
                            <span className="text-xs text-gray-700">{t.category.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-gray-700 max-w-xs truncate">{t.description}</td>
                        <td className="px-5 py-3 text-right font-semibold text-red-600">
                          -{formatCurrency(t.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
