"use client";

import { useEffect } from "react";
import { useForm, type Resolver } from "react-hook-form";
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
import {
  creditCardChargeSchema,
  creditCardChargeUpdateSchema,
  type CreditCardChargeFormValues,
  type CreditCardChargeUpdateValues,
} from "@/lib/validations";
import type { CreditCardCharge } from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (data: CreditCardChargeFormValues | CreditCardChargeUpdateValues) => Promise<void>;
  creditCardId: string;
  monthKey: string;
  charge?: CreditCardCharge | null;
  loading?: boolean;
}

function CreateChargeForm({
  open,
  onClose,
  onSave,
  creditCardId,
  monthKey,
  loading,
}: Omit<Props, "charge">) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreditCardChargeFormValues>({
    resolver: zodResolver(
      creditCardChargeSchema
    ) as Resolver<CreditCardChargeFormValues>,
    defaultValues: {
      creditCardId,
      monthKey,
      description: "",
      currentInstallment: null,
      totalInstallments: null,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        creditCardId,
        monthKey,
        description: "",
        currentInstallment: null,
        totalInstallments: null,
      });
    }
  }, [open, creditCardId, monthKey, reset]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nuevo gasto</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit((data) => onSave(data))}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label>Descripción</Label>
            <Input placeholder="Ej: TV, Luz, Spotify..." {...register("description")} />
            {errors.description && (
              <p className="text-xs text-red-500">{errors.description.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>Monto (cuota del mes)</Label>
            <Input type="number" min={1} step={1} placeholder="Ej: 22000" {...register("amount")} />
            {errors.amount && (
              <p className="text-xs text-red-500">{errors.amount.message}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Cuota actual</Label>
              <Input type="number" min={1} placeholder="Ej: 2" {...register("currentInstallment")} />
            </div>
            <div className="space-y-1.5">
              <Label>Total cuotas</Label>
              <Input type="number" min={1} placeholder="Ej: 24" {...register("totalInstallments")} />
            </div>
          </div>
          {errors.currentInstallment && (
            <p className="text-xs text-red-500">{errors.currentInstallment.message}</p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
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

function EditChargeForm({
  open,
  onClose,
  onSave,
  charge,
  loading,
}: Pick<Props, "open" | "onClose" | "onSave" | "loading"> & { charge: CreditCardCharge }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreditCardChargeUpdateValues>({
    resolver: zodResolver(
      creditCardChargeUpdateSchema
    ) as Resolver<CreditCardChargeUpdateValues>,
  });

  useEffect(() => {
    if (open) {
      reset({
        description: charge.description,
        amount: charge.amount,
        currentInstallment: charge.currentInstallment,
        totalInstallments: charge.totalInstallments,
      });
    }
  }, [open, charge, reset]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar gasto</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit((data) => onSave(data))}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label>Descripción</Label>
            <Input placeholder="Ej: TV, Luz, Spotify..." {...register("description")} />
            {errors.description && (
              <p className="text-xs text-red-500">{errors.description.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>Monto (cuota del mes)</Label>
            <Input type="number" min={1} step={1} placeholder="Ej: 22000" {...register("amount")} />
            {errors.amount && (
              <p className="text-xs text-red-500">{errors.amount.message}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Cuota actual</Label>
              <Input type="number" min={1} placeholder="Ej: 2" {...register("currentInstallment")} />
            </div>
            <div className="space-y-1.5">
              <Label>Total cuotas</Label>
              <Input type="number" min={1} placeholder="Ej: 24" {...register("totalInstallments")} />
            </div>
          </div>
          {errors.currentInstallment && (
            <p className="text-xs text-red-500">{errors.currentInstallment.message}</p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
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

export function CreditCardChargeForm(props: Props) {
  if (props.charge) {
    return <EditChargeForm {...props} charge={props.charge} />;
  }
  return <CreateChargeForm {...props} />;
}
