"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Tags } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CategoryForm } from "@/features/categories/CategoryForm";
import { DeleteCategoryDialog } from "@/features/categories/DeleteCategoryDialog";
import { getIconComponent } from "@/lib/iconOptions";
import type { Category } from "@/types";
import type { CategoryFormValues } from "@/lib/validations";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);

  async function fetchCategories() {
    const res = await fetch("/api/categories");
    const data = await res.json();
    if (res.ok && Array.isArray(data)) {
      setCategories(data);
    } else {
      setCategories([]);
      toast.error(data.error ?? "Error al cargar categorías");
    }
  }

  useEffect(() => {
    fetchCategories().finally(() => setLoading(false));
  }, []);

  async function handleSave(data: CategoryFormValues) {
    setSaving(true);
    try {
      const url = selected ? `/api/categories/${selected.id}` : "/api/categories";
      const method = selected ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        toast.success(selected ? "Categoría actualizada" : "Categoría creada");
        setFormOpen(false);
        setSelected(null);
        await fetchCategories();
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
      const res = await fetch(`/api/categories/${selected.id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Categoría eliminada");
        setDeleteOpen(false);
        setSelected(null);
        await fetchCategories();
      } else {
        const json = await res.json();
        toast.error(json.error ?? "Error al eliminar");
      }
    } catch {
      toast.error("Error de conexión");
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Categorías</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Organiza tus ingresos y gastos por categorías
          </p>
        </div>
        <Button
          onClick={() => { setSelected(null); setFormOpen(true); }}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Nueva categoría
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
              <div className="flex items-center gap-3 animate-pulse">
                <Skeleton className="w-10 h-10 rounded-lg" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-gray-100">
          <Tags className="w-12 h-12 text-gray-300 mb-3" />
          <h3 className="text-gray-500 font-medium">Sin categorías</h3>
          <p className="text-sm text-gray-400 mt-1">Crea tu primera categoría para empezar</p>
          <Button
            className="mt-4 gap-2"
            onClick={() => { setSelected(null); setFormOpen(true); }}
          >
            <Plus className="w-4 h-4" />
            Nueva categoría
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => {
            const Icon = getIconComponent(cat.icon);
            const count = (cat as Category & { _count?: { transactions: number } })._count?.transactions ?? 0;
            return (
              <div
                key={cat.id}
                className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-shadow group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${cat.color}20` }}
                    >
                      <Icon className="w-5 h-5" style={{ color: cat.color }} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{cat.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {count} {count === 1 ? "transacción" : "transacciones"}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => { setSelected(cat); setFormOpen(true); }}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => { setSelected(cat); setDeleteOpen(true); }}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="mt-3 h-1 rounded-full" style={{ backgroundColor: cat.color }} />
              </div>
            );
          })}
        </div>
      )}

      <CategoryForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setSelected(null); }}
        onSave={handleSave}
        category={selected}
        loading={saving}
      />

      <DeleteCategoryDialog
        open={deleteOpen}
        categoryName={selected?.name ?? ""}
        transactionCount={
          (selected as (Category & { _count?: { transactions: number } }) | null)
            ?._count?.transactions ?? 0
        }
        onConfirm={handleDelete}
        onCancel={() => { setDeleteOpen(false); setSelected(null); }}
      />
    </div>
  );
}
