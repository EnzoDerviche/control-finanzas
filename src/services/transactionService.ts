import { prisma } from "@/lib/prisma";
import type { CreateTransactionInput, TransactionFilters } from "@/types";

export async function getTransactions(filters: TransactionFilters = {}) {
  const {
    search,
    categoryId,
    type,
    dateFrom,
    dateTo,
    page = 1,
    pageSize = 10,
    sortBy = "date",
    sortOrder = "desc",
  } = filters;

  const where: {
    description?: { contains: string; mode: "insensitive" };
    categoryId?: string;
    type?: "income" | "expense";
    date?: { gte?: Date; lte?: Date };
  } = {};

  if (search) {
    where.description = { contains: search, mode: "insensitive" };
  }
  if (categoryId) {
    where.categoryId = categoryId;
  }
  if (type) {
    where.type = type as "income" | "expense";
  }
  if (dateFrom || dateTo) {
    where.date = {};
    if (dateFrom) where.date.gte = new Date(dateFrom);
    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      where.date.lte = to;
    }
  }

  const validSortFields = ["date", "amount", "description", "createdAt"];
  const orderField = validSortFields.includes(sortBy) ? sortBy : "date";

  const [data, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: { category: true },
      orderBy: { [orderField]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.transaction.count({ where }),
  ]);

  return {
    data,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getTransactionById(id: string) {
  return prisma.transaction.findUnique({
    where: { id },
    include: { category: true },
  });
}

export async function createTransaction(data: CreateTransactionInput) {
  return prisma.transaction.create({
    data: {
      type: data.type,
      amount: data.amount,
      description: data.description,
      date: new Date(data.date),
      categoryId: data.categoryId,
    },
    include: { category: true },
  });
}

export async function updateTransaction(id: string, data: Partial<CreateTransactionInput>) {
  return prisma.transaction.update({
    where: { id },
    data: {
      ...data,
      ...(data.date ? { date: new Date(data.date) } : {}),
    },
    include: { category: true },
  });
}

export async function deleteTransaction(id: string) {
  return prisma.transaction.delete({ where: { id } });
}
