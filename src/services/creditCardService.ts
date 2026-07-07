import { prisma } from "@/lib/prisma";
import { shiftMonthKey } from "@/lib/utils";
import type {
  CreateCreditCardChargeInput,
  CreateCreditCardInput,
  CreditCardOverview,
  GenerateNextMonthResult,
} from "@/types";
import { Prisma } from "@prisma/client";

function toNumber(value: Prisma.Decimal | number): number {
  return typeof value === "number" ? value : Number(value);
}

function mapCharge(charge: {
  id: string;
  creditCardId: string;
  monthKey: string;
  description: string;
  amount: Prisma.Decimal;
  currentInstallment: number | null;
  totalInstallments: number | null;
  sortOrder: number;
  createdAt: Date;
}) {
  return {
    ...charge,
    amount: toNumber(charge.amount),
  };
}

export async function getCreditCardOverview(
  monthKey: string
): Promise<CreditCardOverview> {
  const [cards, budget] = await Promise.all([
    prisma.creditCard.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        charges: {
          where: { monthKey },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    }),
    prisma.creditCardBudget.findUnique({ where: { monthKey } }),
  ]);

  const cardsWithTotals = cards.map((card) => {
    const charges = card.charges.map(mapCharge);
    const subtotal = charges.reduce((sum, c) => sum + c.amount, 0);
    return {
      id: card.id,
      name: card.name,
      color: card.color,
      sortOrder: card.sortOrder,
      charges,
      subtotal,
    };
  });

  const grandTotal = cardsWithTotals.reduce((sum, c) => sum + c.subtotal, 0);
  const salary = budget ? toNumber(budget.salary) : null;
  const remainder = salary != null ? salary - grandTotal : null;

  return {
    monthKey,
    cards: cardsWithTotals,
    grandTotal,
    salary,
    remainder,
  };
}

export async function createCreditCard(data: CreateCreditCardInput) {
  const maxOrder = await prisma.creditCard.aggregate({
    _max: { sortOrder: true },
  });
  return prisma.creditCard.create({
    data: {
      ...data,
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
    },
  });
}

export async function updateCreditCard(
  id: string,
  data: Partial<CreateCreditCardInput>
) {
  return prisma.creditCard.update({ where: { id }, data });
}

export async function deleteCreditCard(id: string) {
  return prisma.creditCard.delete({ where: { id } });
}

export async function createCreditCardCharge(data: CreateCreditCardChargeInput) {
  const maxOrder = await prisma.creditCardCharge.aggregate({
    where: { creditCardId: data.creditCardId, monthKey: data.monthKey },
    _max: { sortOrder: true },
  });
  const charge = await prisma.creditCardCharge.create({
    data: {
      creditCardId: data.creditCardId,
      monthKey: data.monthKey,
      description: data.description,
      amount: data.amount,
      currentInstallment: data.currentInstallment ?? null,
      totalInstallments: data.totalInstallments ?? null,
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
    },
  });
  return mapCharge(charge);
}

export async function updateCreditCardCharge(
  id: string,
  data: Partial<Omit<CreateCreditCardChargeInput, "creditCardId" | "monthKey">>
) {
  const charge = await prisma.creditCardCharge.update({
    where: { id },
    data: {
      description: data.description,
      amount: data.amount,
      currentInstallment: data.currentInstallment,
      totalInstallments: data.totalInstallments,
    },
  });
  return mapCharge(charge);
}

export async function deleteCreditCardCharge(id: string) {
  return prisma.creditCardCharge.delete({ where: { id } });
}

export async function upsertCreditCardBudget(monthKey: string, salary: number) {
  const budget = await prisma.creditCardBudget.upsert({
    where: { monthKey },
    create: { monthKey, salary },
    update: { salary },
  });
  return toNumber(budget.salary);
}

export class TargetMonthNotEmptyError extends Error {
  constructor(public targetMonthKey: string) {
    super("TARGET_NOT_EMPTY");
  }
}

export async function generateNextMonth(
  sourceMonthKey: string,
  options?: { replace?: boolean }
): Promise<GenerateNextMonthResult> {
  const targetMonthKey = shiftMonthKey(sourceMonthKey, 1);

  const existingTarget = await prisma.creditCardCharge.count({
    where: { monthKey: targetMonthKey },
  });

  if (existingTarget > 0 && !options?.replace) {
    throw new TargetMonthNotEmptyError(targetMonthKey);
  }

  if (existingTarget > 0 && options?.replace) {
    await prisma.creditCardCharge.deleteMany({
      where: { monthKey: targetMonthKey },
    });
  }

  const sourceCharges = await prisma.creditCardCharge.findMany({
    where: { monthKey: sourceMonthKey },
    orderBy: [{ creditCardId: "asc" }, { sortOrder: "asc" }],
  });

  let skipped = 0;
  const toCreate: {
    creditCardId: string;
    monthKey: string;
    description: string;
    amount: Prisma.Decimal;
    currentInstallment: number | null;
    totalInstallments: number | null;
    sortOrder: number;
  }[] = [];

  for (const charge of sourceCharges) {
    const { currentInstallment, totalInstallments } = charge;

    if (
      currentInstallment != null &&
      totalInstallments != null &&
      currentInstallment >= totalInstallments
    ) {
      skipped++;
      continue;
    }

    const nextCurrent =
      currentInstallment != null ? currentInstallment + 1 : null;

    toCreate.push({
      creditCardId: charge.creditCardId,
      monthKey: targetMonthKey,
      description: charge.description,
      amount: charge.amount,
      currentInstallment: nextCurrent,
      totalInstallments,
      sortOrder: charge.sortOrder,
    });
  }

  if (toCreate.length > 0) {
    await prisma.creditCardCharge.createMany({ data: toCreate });
  }

  const [sourceBudget, targetBudget] = await Promise.all([
    prisma.creditCardBudget.findUnique({ where: { monthKey: sourceMonthKey } }),
    prisma.creditCardBudget.findUnique({ where: { monthKey: targetMonthKey } }),
  ]);

  if (sourceBudget && !targetBudget) {
    await prisma.creditCardBudget.create({
      data: { monthKey: targetMonthKey, salary: sourceBudget.salary },
    });
  }

  return {
    sourceMonthKey,
    targetMonthKey,
    created: toCreate.length,
    skipped,
  };
}
