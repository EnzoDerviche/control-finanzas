"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { categorySchema, type CategoryFormValues } from "@/lib/validations";
import type { Category } from "@/types";
import { ICON_OPTIONS } from "@/lib/iconOptions";

const COLOR_PALETTE = [
  "#ef4444", "#f97316", "#eab308", "#22c55e",
  "#14b8a6", "#3b82f6", "#8b5cf6", "#ec4899",
  "#64748b", "#0ea5e9", "#a855f7", "#f43f5e",
];

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (data: CategoryFormValues) => Promise<void>;
  category?: Category | null;
  loading?: boolean;
}

export function CategoryForm({ open, onClose, onSave, category, loading }: Props) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", color: "#3b82f6", icon: "Tag" },
  });

  const selectedColor = watch("color");
  const selectedIcon = watch("icon");

  useEffect(() => {
    if (open) {
      reset(
        category
          ? { name: category.name, color: category.color, icon: category.icon }
          : { name: "", color: "#3b82f6", icon: "Tag" }
      );
    }
  }, [open, category, reset]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{category ? "Editar categoría" : "Nueva categoría"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSave)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Nombre</Label>
            <Input placeholder="Ej: Alimentación" {...register("name")} />
            {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {COLOR_PALETTE.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setValue("color", c)}
                  className="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110"
                  style={{
                    backgroundColor: c,
                    borderColor: selectedColor === c ? "white" : "transparent",
                    outline: selectedColor === c ? `2px solid ${c}` : "none",
                  }}
                />
              ))}
            </div>
            <Input
              type="text"
              placeholder="#3b82f6"
              className="mt-1 h-8 text-xs w-28"
              {...register("color")}
            />
            {errors.color && <p className="text-xs text-red-500">{errors.color.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Ícono</Label>
            <div className="grid grid-cols-8 gap-1.5 max-h-32 overflow-y-auto p-1">
              {ICON_OPTIONS.map(({ name, Icon }) => (
                <button
                  key={name}
                  type="button"
                  title={name}
                  onClick={() => setValue("icon", name)}
                  className={`p-1.5 rounded-lg border transition-colors flex items-center justify-center ${
                    selectedIcon === name
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <Icon className="w-4 h-4 text-gray-600" />
                </button>
              ))}
            </div>
            {errors.icon && <p className="text-xs text-red-500">{errors.icon.message}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {category ? "Guardar cambios" : "Crear categoría"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
