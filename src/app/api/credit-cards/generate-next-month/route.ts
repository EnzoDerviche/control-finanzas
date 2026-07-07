import { NextResponse } from "next/server";
import {
  generateNextMonth,
  TargetMonthNotEmptyError,
} from "@/services/creditCardService";
import { generateNextMonthSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = generateNextMonthSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await generateNextMonth(parsed.data.monthKey, {
      replace: parsed.data.replace,
    });

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof TargetMonthNotEmptyError) {
      return NextResponse.json(
        {
          error: "El mes siguiente ya tiene gastos cargados",
          targetMonthKey: err.targetMonthKey,
          code: "TARGET_NOT_EMPTY",
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Error al generar el mes siguiente" },
      { status: 500 }
    );
  }
}
