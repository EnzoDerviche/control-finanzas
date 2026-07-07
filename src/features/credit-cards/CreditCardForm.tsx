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
import { creditCardSchema, type CreditCardFormValues } from "@/lib/validations";
import type { CreditCardWithCharges } from "@/types";

const COLOR_PALETTE = [
  "#fef08a", "#bfdbfe", "#fbcfe8", "#fed7aa",
  "#ddd6fe", "#bbf7d0", "#3b82f6", "#64748b",
];

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (data: CreditCardFormValues) => Promise<void>;
  card?: Pick<CreditCardWithCharges, "id" | "name" | "color"> | null;
  loading?: boolean;
}

export function CreditCardForm({ open, onClose, onSave, card, loading }: Props) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreditCardFormValues>({
    resolver: zodResolver(creditCardSchema),
    defaultValues: { name: "", color: "#bfdbfe" },
  });

  const selectedColor = watch("color");

  useEffect(() => {
    if (open) {
      reset(
        card
          ? { name: card.name, color: card.color }
          : { name: "", color: "#bfdbfe" }
      );
    }
  }, [open, card, reset]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{card ? "Editar tarjeta" : "Nueva tarjeta / grupo"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSave)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Nombre</Label>
            <Input placeholder="Ej: Visa, Papa, Sofi..." {...register("name")} />
            {errors.name && (
              <p className="text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          <input type="hidden" {...register("color")} />

          <div className="space-y-1.5">
            <Label>Color de grupo</Label>
            <div className="flex flex-wrap gap-2">
              {COLOR_PALETTE.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setValue("color", c)}
                  className="w-7 h-7 rounded-md border-2 transition-transform hover:scale-110"
                  style={{
                    backgroundColor: c,
                    borderColor: selectedColor === c ? "#1e40af" : "transparent",
                  }}
                />
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Guardar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
