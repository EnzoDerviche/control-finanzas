import { z } from "zod";

export const categorySchema = z.object({
  name: z
    .string()
    .min(1, "El nombre es requerido")
    .max(50, "Máximo 50 caracteres"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Color hex inválido"),
  icon: z.string().min(1, "El ícono es requerido"),
});

export const transactionSchema = z.object({
  type: z.enum(["income", "expense"], { message: "Tipo inválido" }),
  amount: z.coerce
    .number({ error: "Ingrese un monto válido" })
    .positive("El monto debe ser mayor a cero"),
  description: z
    .string()
    .min(1, "La descripción es requerida")
    .max(200, "Máximo 200 caracteres"),
  date: z.string().min(1, "La fecha es requerida"),
  categoryId: z.string().min(1, "La categoría es requerida"),
});

export const loginSchema = z.object({
  email: z.string().email("Ingresá un email válido"),
  password: z.string().min(1, "Contraseña requerida"),
});

export const creditCardSchema = z.object({
  name: z
    .string()
    .min(1, "El nombre es requerido")
    .max(50, "Máximo 50 caracteres"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Color hex inválido"),
});

const nullableInstallment = z.preprocess(
  (val: unknown) => {
    if (val === "" || val === null || val === undefined) return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : val;
  },
  z.number().int().positive().nullable()
);

const installmentFields = {
  currentInstallment: nullableInstallment,
  totalInstallments: nullableInstallment,
};

function validateInstallments(
  data: {
    currentInstallment: number | null;
    totalInstallments: number | null;
  },
  ctx: z.RefinementCtx
) {
  const hasCurrent = data.currentInstallment != null;
  const hasTotal = data.totalInstallments != null;
  if (hasCurrent !== hasTotal) {
    ctx.addIssue({
      code: "custom",
      message: "Indicá cuota actual y total (ej. 2 y 24) o dejá ambos vacíos",
      path: ["currentInstallment"],
    });
    return;
  }
  if (
    hasCurrent &&
    hasTotal &&
    data.currentInstallment! > data.totalInstallments!
  ) {
    ctx.addIssue({
      code: "custom",
      message: "La cuota actual no puede superar el total",
      path: ["currentInstallment"],
    });
  }
}

export const creditCardChargeSchema = z
  .object({
    creditCardId: z.string().min(1, "La tarjeta es requerida"),
    monthKey: z.string().regex(/^\d{4}-\d{2}$/, "Mes inválido"),
    description: z
      .string()
      .min(1, "La descripción es requerida")
      .max(200, "Máximo 200 caracteres"),
    amount: z.coerce
      .number({ error: "Ingrese un monto válido" })
      .positive("El monto debe ser mayor a cero"),
    ...installmentFields,
  })
  .superRefine(validateInstallments);

export const creditCardBudgetSchema = z.object({
  monthKey: z.string().regex(/^\d{4}-\d{2}$/, "Mes inválido"),
  salary: z.coerce
    .number({ error: "Ingrese un monto válido" })
    .nonnegative("El sueldo no puede ser negativo"),
});

export const generateNextMonthSchema = z.object({
  monthKey: z.string().regex(/^\d{4}-\d{2}$/, "Mes inválido"),
  replace: z.boolean().optional(),
});

export const creditCardChargeUpdateSchema = z
  .object({
    description: z
      .string()
      .min(1, "La descripción es requerida")
      .max(200, "Máximo 200 caracteres"),
    amount: z.coerce
      .number({ error: "Ingrese un monto válido" })
      .positive("El monto debe ser mayor a cero"),
    ...installmentFields,
  })
  .superRefine(validateInstallments);

export type CategoryFormValues = z.infer<typeof categorySchema>;
export type TransactionFormValues = z.infer<typeof transactionSchema>;
export type LoginFormValues = z.infer<typeof loginSchema>;
export type CreditCardFormValues = z.infer<typeof creditCardSchema>;
export type CreditCardChargeFormValues = z.infer<typeof creditCardChargeSchema>;
export type CreditCardChargeUpdateValues = z.infer<
  typeof creditCardChargeUpdateSchema
>;
export type CreditCardBudgetFormValues = z.infer<typeof creditCardBudgetSchema>;
export type GenerateNextMonthInput = z.infer<typeof generateNextMonthSchema>;
