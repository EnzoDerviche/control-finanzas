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

interface Props {
  open: boolean;
  cardName: string;
  chargeCount: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteCreditCardDialog({
  open,
  cardName,
  chargeCount,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <AlertDialog open={open} onOpenChange={(v) => !v && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar tarjeta?</AlertDialogTitle>
          <AlertDialogDescription>
            Estás por eliminar <strong>{cardName}</strong>.
            {chargeCount > 0 && (
              <>
                {" "}
                Se eliminarán también <strong>{chargeCount} gastos</strong> de
                este mes y de otros meses.
              </>
            )}{" "}
            Esta acción no se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
