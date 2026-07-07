import { NextResponse } from "next/server";
import {
  deleteCreditCard,
  updateCreditCard,
} from "@/services/creditCardService";
import { creditCardSchema } from "@/lib/validations";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = creditCardSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const card = await updateCreditCard(id, parsed.data);
    return NextResponse.json(card);
  } catch {
    return NextResponse.json(
      { error: "Error al actualizar tarjeta" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await deleteCreditCard(id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Error al eliminar tarjeta" },
      { status: 500 }
    );
  }
}
