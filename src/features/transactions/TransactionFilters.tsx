"use client";

import { useEffect, useState } from "react";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { Category, TransactionFilters } from "@/types";

interface Props {
  filters: TransactionFilters;
  categories: Category[];
  onChange: (filters: TransactionFilters) => void;
}

export function TransactionFiltersBar({ filters, categories, onChange }: Props) {
  const [search, setSearch] = useState(filters.search ?? "");

  useEffect(() => {
    const t = setTimeout(() => {
      onChange({ ...filters, search: search || undefined, page: 1 });
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  function handleReset() {
    setSearch("");
    onChange({ page: 1, pageSize: filters.pageSize });
  }

  const hasFilters = !!(filters.search || filters.categoryId || filters.type || filters.dateFrom || filters.dateTo);

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
        <SlidersHorizontal className="w-4 h-4" />
        Filtros
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={handleReset} className="ml-auto h-7 text-xs gap-1 text-gray-500">
            <X className="w-3 h-3" /> Limpiar
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <Input
            placeholder="Buscar descripción..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-sm"
          />
        </div>

        <Select
          value={filters.categoryId ?? "all"}
          onValueChange={(v) => onChange({ ...filters, categoryId: !v || v === "all" ? undefined : v, page: 1 })}
        >
          <SelectTrigger className="h-8 text-sm">
            <SelectValue placeholder="Categoría" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las categorías</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.type ?? "all"}
          onValueChange={(v) => onChange({ ...filters, type: !v || v === "all" ? undefined : (v as "income" | "expense"), page: 1 })}
        >
          <SelectTrigger className="h-8 text-sm">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            <SelectItem value="income">Ingresos</SelectItem>
            <SelectItem value="expense">Gastos</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex gap-1">
          <Input
            type="date"
            value={filters.dateFrom ?? ""}
            onChange={(e) => onChange({ ...filters, dateFrom: e.target.value || undefined, page: 1 })}
            className="h-8 text-sm"
            title="Desde"
          />
          <Input
            type="date"
            value={filters.dateTo ?? ""}
            onChange={(e) => onChange({ ...filters, dateTo: e.target.value || undefined, page: 1 })}
            className="h-8 text-sm"
            title="Hasta"
          />
        </div>
      </div>
    </div>
  );
}
