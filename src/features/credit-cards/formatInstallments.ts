import type { CreditCardCharge } from "@/types";

export function formatInstallments(charge: Pick<
  CreditCardCharge,
  "currentInstallment" | "totalInstallments"
>): string {
  if (
    charge.currentInstallment != null &&
    charge.totalInstallments != null
  ) {
    return `${charge.currentInstallment}/${charge.totalInstallments}`;
  }
  return "—";
}
