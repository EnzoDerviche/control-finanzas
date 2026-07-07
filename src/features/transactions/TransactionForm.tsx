"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { transactionSchema, type TransactionFormValues } from "@/lib/validations";
import type { Category, Transaction } from "@/types";
import { getIconComponent } from "@/lib/iconOptions";

type TransactionInput = z.input<typeof transactionSchema>;

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (data: TransactionFormValues) => Promise<void>;
  transaction?: Transaction | null;
  categories: Category[];
  loading?: boolean;
}

export function TransactionForm({
  open,
  onClose,
  onSave,
  transaction,
  categories,
  loading,
}: Props) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<TransactionInput, unknown, TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: "expense",
      amount: "" as unknown as number,
      description: "",
      date: format(new Date(), "yyyy-MM-dd"),
      categoryId: "",
    },
  });

  const type = watch("type");

  useEffect(() => {
    if (open) {
      if (transaction) {
        reset({
          type: transaction.type,
          amount: transaction.amount,
          description: transaction.description,
          date: format(new Date(transaction.date), "yyyy-MM-dd"),
          categoryId: transaction.categoryId,
        });
      } else {
        reset({
          type: "expense",
          amount: "" as unknown as number,
          description: "",
          date: format(new Date(), "yyyy-MM-dd"),
          categoryId: "",
        });
      }
    }
  }, [open, transaction, reset]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {transaction ? "Editar transacción" : "Nueva transacción"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSave)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Tipo</Label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setValue("type", "income")}
                className={`py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                  type === "income"
                    ? "bg-green-50 border-green-300 text-green-700"
                    : "border-gray-200 text-gray-500 hover:border-gray-300"
                }`}
              >
                Ingreso
              </button>
              <button
                type="button"
                onClick={() => setValue("type", "expense")}
                className={`py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                  type === "expense"
                    ? "bg-red-50 border-red-300 text-red-700"
                    : "border-gray-200 text-gray-500 hover:border-gray-300"
                }`}
              >
                Gasto
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Monto</Label>
            <Input
              type="number"
              step="0.01"
              placeholder="0.00"
              {...register("amount")}
            />
            {errors.amount && (
              <p className="text-xs text-red-500">{errors.amount.message as string}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Descripción</Label>
            <Input placeholder="Descripción del movimiento" {...register("description")} />
            {errors.description && (
              <p className="text-xs text-red-500">{errors.description.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Categoría</Label>
            <Select
              value={watch("categoryId") ?? ""}
              onValueChange={(v) => setValue("categoryId", v ?? "")}
            >
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar categoría" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => {
                  const Icon = getIconComponent(cat.icon);
                  return (
                    <SelectItem key={cat.id} value={cat.id}>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-4 h-4 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: `${cat.color}30` }}
                        >
                          <Icon className="w-2.5 h-2.5" style={{ color: cat.color }} />
                        </div>
                        {cat.name}
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            {errors.categoryId && (
              <p className="text-xs text-red-500">{errors.categoryId.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Fecha</Label>
            <Input type="date" {...register("date")} />
            {errors.date && (
              <p className="text-xs text-red-500">{errors.date.message}</p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className={
                type === "income"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-blue-600 hover:bg-blue-700"
              }
            >
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {transaction ? "Guardar cambios" : "Crear transacción"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
