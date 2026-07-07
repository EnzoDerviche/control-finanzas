import { NextResponse } from "next/server";
import {
  createCreditCard,
  getCreditCardOverview,
} from "@/services/creditCardService";
import { creditCardSchema } from "@/lib/validations";
import { getMonthKey } from "@/lib/utils";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const monthKey = searchParams.get("month") ?? getMonthKey();
    const overview = await getCreditCardOverview(monthKey);
    return NextResponse.json(overview);
  } catch {
    return NextResponse.json(
      { error: "Error al obtener tarjetas" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = creditCardSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const card = await createCreditCard(parsed.data);
    return NextResponse.json(card, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Error al crear tarjeta" },
      { status: 500 }
    );
  }
}
