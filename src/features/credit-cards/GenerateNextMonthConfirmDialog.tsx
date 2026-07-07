"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatMonthKey, shiftMonthKey } from "@/lib/utils";

interface Props {
  open: boolean;
  monthKey: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function GenerateNextMonthConfirmDialog({
  open,
  monthKey,
  onConfirm,
  onCancel,
}: Props) {
  const targetMonthKey = shiftMonthKey(monthKey, 1);

  return (
    <AlertDialog open={open} onOpenChange={(v) => !v && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Generar mes siguiente?</AlertDialogTitle>
          <AlertDialogDescription>
            Se copiarán los gastos de{" "}
            <span className="capitalize font-medium text-gray-700">
              {formatMonthKey(monthKey)}
            </span>{" "}
            a{" "}
            <span className="capitalize font-medium text-gray-700">
              {formatMonthKey(targetMonthKey)}
            </span>
            . Las cuotas activas sumarán 1; las que ya terminaron no se
            copiarán.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Generar mes</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
