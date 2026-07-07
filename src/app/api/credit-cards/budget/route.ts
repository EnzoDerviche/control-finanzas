import { NextResponse } from "next/server";
import { upsertCreditCardBudget } from "@/services/creditCardService";
import { creditCardBudgetSchema } from "@/lib/validations";

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const parsed = creditCardBudgetSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const salary = await upsertCreditCardBudget(
      parsed.data.monthKey,
      parsed.data.salary
    );
    return NextResponse.json({ monthKey: parsed.data.monthKey, salary });
  } catch {
    return NextResponse.json(
      { error: "Error al guardar sueldo" },
      { status: 500 }
    );
  }
}
