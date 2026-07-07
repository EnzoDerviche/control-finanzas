import { NextResponse } from "next/server";
import { getReportData } from "@/services/reportService";

export async function GET() {
  try {
    const data = await getReportData();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Error al obtener reportes" }, { status: 500 });
  }
}
