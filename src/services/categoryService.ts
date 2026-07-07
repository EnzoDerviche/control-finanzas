import { prisma } from "@/lib/prisma";
import type { CreateCategoryInput } from "@/types";

export async function getAllCategories() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { transactions: true } } },
  });
}

export async function getCategoryById(id: string) {
  return prisma.category.findUnique({ where: { id } });
}

export async function createCategory(data: CreateCategoryInput) {
  return prisma.category.create({ data });
}

export async function updateCategory(id: string, data: Partial<CreateCategoryInput>) {
  return prisma.category.update({ where: { id }, data });
}

export async function deleteCategory(id: string) {
  return prisma.category.delete({ where: { id } });
}

export async function categoryNameExists(name: string, excludeId?: string) {
  const cat = await prisma.category.findFirst({
    where: { name: { equals: name, mode: "insensitive" }, NOT: excludeId ? { id: excludeId } : undefined },
  });
  return !!cat;
}
