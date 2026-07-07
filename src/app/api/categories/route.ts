import { NextResponse } from "next/server";
import {
  getAllCategories,
  createCategory,
  categoryNameExists,
} from "@/services/categoryService";
import { categorySchema } from "@/lib/validations";

export async function GET() {
  try {
    const categories = await getAllCategories();
    return NextResponse.json(categories);
  } catch {
    return NextResponse.json({ error: "Error al obtener categorías" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = categorySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const exists = await categoryNameExists(parsed.data.name);
    if (exists) {
      return NextResponse.json(
        { error: "Ya existe una categoría con ese nombre" },
        { status: 409 }
      );
    }

    const category = await createCategory(parsed.data);
    return NextResponse.json(category, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Error al crear categoría" }, { status: 500 });
  }
}
