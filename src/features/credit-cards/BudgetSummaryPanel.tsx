"use client";

import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  salary: number | null;
  grandTotal: number;
  remainder: number | null;
  onSalaryChange: (salary: number) => Promise<void>;
}

export function BudgetSummaryPanel({
  salary,
  grandTotal,
  remainder,
  onSalaryChange,
}: Props) {
  const [salaryInput, setSalaryInput] = useState(
    salary != null ? String(salary) : ""
  );

  useEffect(() => {
    setSalaryInput(salary != null ? String(salary) : "");
  }, [salary]);

  async function handleBlur() {
    const value = Number(salaryInput);
    if (Number.isNaN(value) || value < 0) return;
    if (salary === value) return;
    await onSalaryChange(value);
  }

  return (
    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-emerald-900 mb-3">
        Resumen del mes
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1">
          <Label className="text-xs text-emerald-800">Sueldo</Label>
          <Input
            type="number"
            min={0}
            step={1}
            value={salaryInput}
            onChange={(e) => setSalaryInput(e.target.value)}
            onBlur={handleBlur}
            placeholder="0"
            className="h-9 bg-white border-emerald-200"
          />
        </div>
        <div>
          <p className="text-xs text-emerald-800 mb-1">Gastos en tarjetas</p>
          <p className="text-lg font-bold text-emerald-950">
            {formatCurrency(grandTotal)}
          </p>
        </div>
        <div>
          <p className="text-xs text-emerald-800 mb-1">Resta</p>
          <p
            className={cn(
              "text-lg font-bold",
              remainder == null
                ? "text-emerald-600"
                : remainder >= 0
                  ? "text-emerald-700"
                  : "text-red-600"
            )}
          >
            {remainder != null ? formatCurrency(remainder) : "—"}
          </p>
        </div>
      </div>
    </div>
  );
}
