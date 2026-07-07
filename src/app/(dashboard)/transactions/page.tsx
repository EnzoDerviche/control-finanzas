"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TransactionForm } from "@/features/transactions/TransactionForm";
import { DeleteTransactionDialog } from "@/features/transactions/DeleteTransactionDialog";
import { TransactionFiltersBar } from "@/features/transactions/TransactionFilters";
import type { Category, Transaction, TransactionFilters, PaginatedTransactions } from "@/types";
import type { TransactionFormValues } from "@/lib/validations";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getIconComponent } from "@/lib/iconOptions";
import { cn } from "@/lib/utils";

type SortField = "date" | "amount" | "description";

export default function TransactionsPage() {
  const [result, setResult] = useState<PaginatedTransactions | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [saving, setSaving] = useState(false);
  const [filters, setFilters] = useState<TransactionFilters>({
    page: 1,
    pageSize: 10,
    sortBy: "date",
    sortOrder: "desc",
  });

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== undefined && v !== "") params.set(k, String(v));
      });
      const res = await fetch(`/api/transactions?${params}`);
      const data = await res.json();
      setResult(data);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch("/api/categories");
        const data = await res.json();
        if (res.ok && Array.isArray(data)) {
          setCategories(data);
        } else {
          setCategories([]);
          toast.error(data.error ?? "Error al cargar categorías");
        }
      } catch {
        setCategories([]);
        toast.error("Error de conexión");
      }
    }
    loadCategories();
  }, []);

  async function handleSave(data: TransactionFormValues) {
    setSaving(true);
    try {
      const url = selected ? `/api/transactions/${selected.id}` : "/api/transactions";
      const method = selected ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        toast.success(selected ? "Transacción actualizada" : "Transacción creada");
        setFormOpen(false);
        setSelected(null);
        await fetchTransactions();
      } else {
        const json = await res.json();
        toast.error(json.error ?? "Error al guardar");
      }
    } catch {
      toast.error("Error de conexión");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selected) return;
    try {
      const res = await fetch(`/api/transactions/${selected.id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Transacción eliminada");
        setDeleteOpen(false);
        setSelected(null);
        await fetchTransactions();
      } else {
        const json = await res.json();
        toast.error(json.error ?? "Error al eliminar");
      }
    } catch {
      toast.error("Error de conexión");
    }
  }

  function handleSort(field: SortField) {
    setFilters((prev) => ({
      ...prev,
      sortBy: field,
      sortOrder: prev.sortBy === field && prev.sortOrder === "asc" ? "desc" : "asc",
      page: 1,
    }));
  }

  function SortIcon({ field }: { field: SortField }) {
    if (filters.sortBy !== field) return <ArrowUpDown className="w-3 h-3 ml-1 text-gray-300" />;
    return filters.sortOrder === "asc"
      ? <ArrowUp className="w-3 h-3 ml-1 text-blue-500" />
      : <ArrowDown className="w-3 h-3 ml-1 text-blue-500" />;
  }

  const transactions = result?.data ?? [];
  const total = result?.total ?? 0;
  const totalPages = result?.totalPages ?? 1;

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Movimientos</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {total > 0 ? `${total} transacciones registradas` : "Sin transacciones registradas"}
          </p>
        </div>
        <Button
          onClick={() => { setSelected(null); setFormOpen(true); }}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Nueva transacción
        </Button>
      </div>

      <TransactionFiltersBar
        filters={filters}
        categories={categories}
        onChange={setFilters}
      />

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  <button
                    onClick={() => handleSort("date")}
                    className="flex items-center hover:text-gray-700"
                  >
                    Fecha <SortIcon field="date" />
                  </button>
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Categoría</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Tipo</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  <button
                    onClick={() => handleSort("description")}
                    className="flex items-center hover:text-gray-700"
                  >
                    Descripción <SortIcon field="description" />
                  </button>
                </th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  <button
                    onClick={() => handleSort("amount")}
                    className="flex items-center ml-auto hover:text-gray-700"
                  >
                    Monto <SortIcon field="amount" />
                  </button>
                </th>
                <th className="px-4 py-3 w-20" />
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    <td className="px-4 py-3"><Skeleton className="h-4 w-20" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-4 w-24" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-5 w-16 rounded-full" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-4 w-40" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-4 w-20 ml-auto" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-6 w-12 ml-auto" /></td>
                  </tr>
                ))
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <ArrowLeftRight className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">Sin transacciones</p>
                    <p className="text-sm text-gray-400 mt-1">
                      Ajusta los filtros o crea una nueva transacción
                    </p>
                  </td>
                </tr>
              ) : (
                transactions.map((t) => {
                  const Icon = getIconComponent(t.category.icon);
                  return (
                    <tr
                      key={t.id}
                      className="border-b border-gray-50 hover:bg-gray-50 transition-colors group"
                    >
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap text-xs">
                        {formatDate(t.date)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: `${t.category.color}20` }}
                          >
                            <Icon className="w-3.5 h-3.5" style={{ color: t.category.color }} />
                          </div>
                          <span className="text-xs text-gray-700 font-medium">{t.category.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-xs",
                            t.type === "income"
                              ? "text-green-700 bg-green-50 border-green-200"
                              : "text-red-700 bg-red-50 border-red-200"
                          )}
                        >
                          {t.type === "income" ? "Ingreso" : "Gasto"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-700 max-w-xs truncate">
                        {t.description}
                      </td>
                      <td className={cn(
                        "px-4 py-3 text-right font-semibold whitespace-nowrap",
                        t.type === "income" ? "text-green-600" : "text-red-600"
                      )}>
                        {t.type === "income" ? "+" : "-"}{formatCurrency(t.amount)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => { setSelected(t); setFormOpen(true); }}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => { setSelected(t); setDeleteOpen(true); }}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-400">
              Página {filters.page} de {totalPages} · {total} resultados
            </p>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilters((p) => ({ ...p, page: (p.page ?? 1) - 1 }))}
                disabled={(filters.page ?? 1) <= 1}
                className="h-7 w-7 p-0"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </Button>
              {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
                const page = i + 1;
                return (
                  <Button
                    key={page}
                    variant={filters.page === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilters((p) => ({ ...p, page }))}
                    className="h-7 w-7 p-0 text-xs"
                  >
                    {page}
                  </Button>
                );
              })}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilters((p) => ({ ...p, page: (p.page ?? 1) + 1 }))}
                disabled={(filters.page ?? 1) >= totalPages}
                className="h-7 w-7 p-0"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>

      <TransactionForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setSelected(null); }}
        onSave={handleSave}
        transaction={selected}
        categories={categories}
        loading={saving}
      />

      <DeleteTransactionDialog
        open={deleteOpen}
        description={selected?.description ?? ""}
        onConfirm={handleDelete}
        onCancel={() => { setDeleteOpen(false); setSelected(null); }}
      />
    </div>
  );
}
