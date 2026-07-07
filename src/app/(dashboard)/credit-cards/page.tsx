"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  CalendarPlus,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CreditCardForm } from "@/features/credit-cards/CreditCardForm";
import { CreditCardChargeForm } from "@/features/credit-cards/CreditCardChargeForm";
import { DeleteCreditCardDialog } from "@/features/credit-cards/DeleteCreditCardDialog";
import { DeleteCreditCardChargeDialog } from "@/features/credit-cards/DeleteCreditCardChargeDialog";
import { GenerateNextMonthDialog } from "@/features/credit-cards/GenerateNextMonthDialog";
import { GenerateNextMonthConfirmDialog } from "@/features/credit-cards/GenerateNextMonthConfirmDialog";
import { BudgetSummaryPanel } from "@/features/credit-cards/BudgetSummaryPanel";
import { formatInstallments } from "@/features/credit-cards/formatInstallments";
import type {
  CreditCardCharge,
  CreditCardOverview,
  CreditCardWithCharges,
} from "@/types";
import type {
  CreditCardChargeFormValues,
  CreditCardChargeUpdateValues,
  CreditCardFormValues,
} from "@/lib/validations";
import {
  cn,
  formatCurrency,
  formatMonthKey,
  getMonthKey,
  shiftMonthKey,
} from "@/lib/utils";

export default function CreditCardsPage() {
  const [monthKey, setMonthKey] = useState(getMonthKey());
  const [overview, setOverview] = useState<CreditCardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [cardFormOpen, setCardFormOpen] = useState(false);
  const [chargeFormOpen, setChargeFormOpen] = useState(false);
  const [deleteCardOpen, setDeleteCardOpen] = useState(false);

  const [selectedCard, setSelectedCard] = useState<CreditCardWithCharges | null>(
    null
  );
  const [selectedCharge, setSelectedCharge] = useState<CreditCardCharge | null>(
    null
  );
  const [chargeCardId, setChargeCardId] = useState<string | null>(null);
  const [generatingMonth, setGeneratingMonth] = useState(false);
  const [replaceMonthOpen, setReplaceMonthOpen] = useState(false);
  const [pendingTargetMonth, setPendingTargetMonth] = useState<string | null>(
    null
  );
  const [deleteChargeOpen, setDeleteChargeOpen] = useState(false);
  const [chargeToDelete, setChargeToDelete] = useState<CreditCardCharge | null>(
    null
  );
  const [generateConfirmOpen, setGenerateConfirmOpen] = useState(false);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/credit-cards?month=${monthKey}`);
      const data = await res.json();
      if (res.ok && data.cards) {
        setOverview(data);
      } else {
        setOverview(null);
        toast.error(data.error ?? "Error al cargar tarjetas");
      }
    } catch {
      toast.error("Error de conexión");
    } finally {
      setLoading(false);
    }
  }, [monthKey]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  async function handleSaveCard(data: CreditCardFormValues) {
    setSaving(true);
    try {
      const url = selectedCard
        ? `/api/credit-cards/${selectedCard.id}`
        : "/api/credit-cards";
      const method = selectedCard ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        toast.success(selectedCard ? "Tarjeta actualizada" : "Tarjeta creada");
        setCardFormOpen(false);
        setSelectedCard(null);
        await fetchOverview();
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

  async function handleSaveCharge(
    data: CreditCardChargeFormValues | CreditCardChargeUpdateValues
  ) {
    setSaving(true);
    try {
      const isEdit = !!selectedCharge;
      const url = isEdit
        ? `/api/credit-cards/charges/${selectedCharge.id}`
        : "/api/credit-cards/charges";
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        toast.success(isEdit ? "Gasto actualizado" : "Gasto agregado");
        setChargeFormOpen(false);
        setSelectedCharge(null);
        setChargeCardId(null);
        await fetchOverview();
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

  async function handleDeleteCard() {
    if (!selectedCard) return;
    try {
      const res = await fetch(`/api/credit-cards/${selectedCard.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Tarjeta eliminada");
        setDeleteCardOpen(false);
        setSelectedCard(null);
        await fetchOverview();
      } else {
        const json = await res.json();
        toast.error(json.error ?? "Error al eliminar");
      }
    } catch {
      toast.error("Error de conexión");
    }
  }

  async function confirmDeleteCharge() {
    if (!chargeToDelete) return;
    try {
      const res = await fetch(`/api/credit-cards/charges/${chargeToDelete.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Gasto eliminado");
        setDeleteChargeOpen(false);
        setChargeToDelete(null);
        await fetchOverview();
      } else {
        const json = await res.json();
        toast.error(json.error ?? "Error al eliminar");
      }
    } catch {
      toast.error("Error de conexión");
    }
  }

  async function runGenerateNextMonth(replace = false) {
    setGeneratingMonth(true);
    try {
      const res = await fetch("/api/credit-cards/generate-next-month", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ monthKey, replace }),
      });
      const json = await res.json();

      if (res.status === 409 && json.code === "TARGET_NOT_EMPTY") {
        setPendingTargetMonth(json.targetMonthKey);
        setReplaceMonthOpen(true);
        return;
      }

      if (res.ok) {
        const skippedMsg =
          json.skipped > 0
            ? ` · ${json.skipped} cuota${json.skipped === 1 ? "" : "s"} finalizada${json.skipped === 1 ? "" : "s"} omitida${json.skipped === 1 ? "" : "s"}`
            : "";
        toast.success(
          `${json.created} gasto${json.created === 1 ? "" : "s"} copiado${json.created === 1 ? "" : "s"} a ${formatMonthKey(json.targetMonthKey)}${skippedMsg}`
        );
        setReplaceMonthOpen(false);
        setPendingTargetMonth(null);
        setMonthKey(json.targetMonthKey);
      } else {
        toast.error(json.error ?? "Error al generar mes");
      }
    } catch {
      toast.error("Error de conexión");
    } finally {
      setGeneratingMonth(false);
    }
  }

  function handleGenerateNextMonth() {
    const totalCharges = (overview?.cards ?? []).reduce(
      (n, c) => n + c.charges.length,
      0
    );
    if (totalCharges === 0) {
      toast.error("No hay gastos en este mes para copiar");
      return;
    }
    setGenerateConfirmOpen(true);
  }

  async function handleSalaryChange(salary: number) {
    try {
      const res = await fetch("/api/credit-cards/budget", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ monthKey, salary }),
      });
      if (res.ok) {
        await fetchOverview();
      } else {
        const json = await res.json();
        toast.error(json.error ?? "Error al guardar sueldo");
      }
    } catch {
      toast.error("Error de conexión");
    }
  }

  const cards = overview?.cards ?? [];
  const grandTotal = overview?.grandTotal ?? 0;

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            Gastos en tarjetas
          </h2>
          <p className="text-sm text-gray-500 mt-0.5 capitalize">
            {formatMonthKey(monthKey)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg p-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => setMonthKey((m) => shiftMonthKey(m, -1))}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <input
              type="month"
              value={monthKey}
              onChange={(e) => e.target.value && setMonthKey(e.target.value)}
              className="text-sm border-0 bg-transparent focus:outline-none px-1"
            />
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => setMonthKey((m) => shiftMonthKey(m, 1))}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          <Button
            variant="outline"
            onClick={handleGenerateNextMonth}
            disabled={generatingMonth || loading}
            className="gap-2"
          >
            {generatingMonth ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CalendarPlus className="w-4 h-4" />
            )}
            Generar mes siguiente
          </Button>

          <Button
            onClick={() => {
              setSelectedCard(null);
              setCardFormOpen(true);
            }}
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            Nueva tarjeta
          </Button>
        </div>
      </div>

      {!loading && overview && (
        <BudgetSummaryPanel
          salary={overview.salary}
          grandTotal={overview.grandTotal}
          remainder={overview.remainder}
          onSalaryChange={handleSalaryChange}
        />
      )}

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      ) : cards.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 py-16 text-center shadow-sm">
          <CreditCard className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">Sin tarjetas configuradas</p>
          <p className="text-sm text-gray-400 mt-1 max-w-sm mx-auto">
            Creá una tarjeta por cada plástico o grupo (Papa, Mío, Sofi…) y
            cargá los gastos con monto y cuotas.
          </p>
          <Button
            className="mt-4 gap-2"
            onClick={() => setCardFormOpen(true)}
          >
            <Plus className="w-4 h-4" />
            Primera tarjeta
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {cards.map((card) => (
            <div
              key={card.id}
              className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden"
            >
              <div
                className="flex items-center justify-between px-4 py-2.5"
                style={{ backgroundColor: card.color }}
              >
                <h3 className="font-semibold text-gray-900 text-sm">
                  {card.name}
                </h3>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setSelectedCard(card);
                      setCardFormOpen(true);
                    }}
                    className="p-1.5 rounded-lg text-gray-700/70 hover:text-gray-900 hover:bg-black/5"
                    title="Editar tarjeta"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedCard(card);
                      setDeleteCardOpen(true);
                    }}
                    className="p-1.5 rounded-lg text-gray-700/70 hover:text-red-700 hover:bg-red-50"
                    title="Eliminar tarjeta"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/80">
                      <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500 uppercase">
                        Descripción
                      </th>
                      <th className="text-center px-3 py-2 text-xs font-semibold text-gray-500 uppercase w-24">
                        Cuotas
                      </th>
                      <th className="text-right px-4 py-2 text-xs font-semibold text-gray-500 uppercase w-32">
                        Precio
                      </th>
                      <th className="w-16" />
                    </tr>
                  </thead>
                  <tbody>
                    {card.charges.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 py-6 text-center text-gray-400 text-xs"
                        >
                          Sin gastos este mes
                        </td>
                      </tr>
                    ) : (
                      card.charges.map((charge) => (
                        <tr
                          key={charge.id}
                          className="border-b border-gray-50 hover:bg-gray-50/50 group"
                        >
                          <td className="px-4 py-2 text-gray-800">
                            {charge.description}
                          </td>
                          <td className="px-3 py-2 text-center text-gray-500 text-xs font-mono">
                            {formatInstallments(charge)}
                          </td>
                          <td className="px-4 py-2 text-right font-medium text-gray-900">
                            {formatCurrency(charge.amount)}
                          </td>
                          <td className="px-2 py-2">
                            <div className="flex justify-end gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => {
                                  setSelectedCharge(charge);
                                  setChargeCardId(card.id);
                                  setChargeFormOpen(true);
                                }}
                                className="p-1 rounded text-gray-400 hover:text-blue-600"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  setChargeToDelete(charge);
                                  setDeleteChargeOpen(true);
                                }}
                                className="p-1 rounded text-gray-400 hover:text-red-600"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  <tfoot>
                    <tr
                      className="font-semibold"
                      style={{ backgroundColor: `${card.color}40` }}
                    >
                      <td className="px-4 py-2 text-gray-800" colSpan={2}>
                        Subtotal
                      </td>
                      <td className="px-4 py-2 text-right text-gray-900">
                        {formatCurrency(card.subtotal)}
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="px-4 py-2 border-t border-gray-50">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-xs gap-1 text-gray-600"
                  onClick={() => {
                    setSelectedCharge(null);
                    setChargeCardId(card.id);
                    setChargeFormOpen(true);
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Agregar gasto
                </Button>
              </div>
            </div>
          ))}

          <div
            className={cn(
              "rounded-xl border-2 px-4 py-3 flex items-center justify-between",
              "bg-red-50 border-red-200"
            )}
          >
            <span className="font-bold text-red-900 uppercase text-sm tracking-wide">
              Total general
            </span>
            <span className="text-xl font-bold text-red-700">
              {formatCurrency(grandTotal)}
            </span>
          </div>
        </div>
      )}

      <CreditCardForm
        open={cardFormOpen}
        onClose={() => {
          setCardFormOpen(false);
          setSelectedCard(null);
        }}
        onSave={handleSaveCard}
        card={selectedCard}
        loading={saving}
      />

      {chargeCardId && (
        <CreditCardChargeForm
          open={chargeFormOpen}
          onClose={() => {
            setChargeFormOpen(false);
            setSelectedCharge(null);
            setChargeCardId(null);
          }}
          onSave={handleSaveCharge}
          creditCardId={chargeCardId}
          monthKey={monthKey}
          charge={selectedCharge}
          loading={saving}
        />
      )}

      <DeleteCreditCardDialog
        open={deleteCardOpen}
        cardName={selectedCard?.name ?? ""}
        chargeCount={selectedCard?.charges.length ?? 0}
        onConfirm={handleDeleteCard}
        onCancel={() => {
          setDeleteCardOpen(false);
          setSelectedCard(null);
        }}
      />

      <GenerateNextMonthConfirmDialog
        open={generateConfirmOpen}
        monthKey={monthKey}
        onConfirm={() => {
          setGenerateConfirmOpen(false);
          runGenerateNextMonth(false);
        }}
        onCancel={() => setGenerateConfirmOpen(false)}
      />

      <GenerateNextMonthDialog
        open={replaceMonthOpen}
        targetMonthKey={pendingTargetMonth ?? shiftMonthKey(monthKey, 1)}
        onConfirm={() => runGenerateNextMonth(true)}
        onCancel={() => {
          setReplaceMonthOpen(false);
          setPendingTargetMonth(null);
        }}
      />

      <DeleteCreditCardChargeDialog
        open={deleteChargeOpen}
        description={chargeToDelete?.description ?? ""}
        onConfirm={confirmDeleteCharge}
        onCancel={() => {
          setDeleteChargeOpen(false);
          setChargeToDelete(null);
        }}
      />
    </div>
  );
}
