import { NextResponse } from "next/server";
import { createCreditCardCharge } from "@/services/creditCardService";
import { creditCardChargeSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = creditCardChargeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const charge = await createCreditCardCharge(parsed.data);
    return NextResponse.json(charge, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Error al crear gasto" },
      { status: 500 }
    );
  }
}
