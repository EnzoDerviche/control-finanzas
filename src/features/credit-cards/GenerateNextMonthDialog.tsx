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
import { formatMonthKey } from "@/lib/utils";

interface Props {
  open: boolean;
  targetMonthKey: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function GenerateNextMonthDialog({
  open,
  targetMonthKey,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <AlertDialog open={open} onOpenChange={(v) => !v && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Reemplazar gastos del mes siguiente?</AlertDialogTitle>
          <AlertDialogDescription>
            <span className="capitalize">{formatMonthKey(targetMonthKey)}</span> ya
            tiene gastos cargados. Si continuás, se borrarán y se volverán a
            generar desde el mes actual (con las cuotas actualizadas).
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Reemplazar y generar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
