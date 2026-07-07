import { NextResponse } from "next/server";
import { getTransactions, createTransaction } from "@/services/transactionService";
import { transactionSchema } from "@/lib/validations";
import type { TransactionFilters } from "@/types";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const filters: TransactionFilters = {
      search: searchParams.get("search") ?? undefined,
      categoryId: searchParams.get("categoryId") ?? undefined,
      type: (searchParams.get("type") as TransactionFilters["type"]) ?? undefined,
      dateFrom: searchParams.get("dateFrom") ?? undefined,
      dateTo: searchParams.get("dateTo") ?? undefined,
      page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
      pageSize: searchParams.get("pageSize") ? Number(searchParams.get("pageSize")) : 10,
      sortBy: searchParams.get("sortBy") ?? "date",
      sortOrder: (searchParams.get("sortOrder") as "asc" | "desc") ?? "desc",
    };

    const result = await getTransactions(filters);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Error al obtener transacciones" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = transactionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const transaction = await createTransaction(parsed.data);
    return NextResponse.json(transaction, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Error al crear transacción" }, { status: 500 });
  }
}
