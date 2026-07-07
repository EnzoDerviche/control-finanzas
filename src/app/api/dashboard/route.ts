import { NextResponse } from "next/server";
import {
  getDashboardStats,
  getExpensesByCategory,
  getMonthlyData,
} from "@/services/dashboardService";

export async function GET() {
  try {
    const [stats, expensesByCategory, monthlyData] = await Promise.all([
      getDashboardStats(),
      getExpensesByCategory(),
      getMonthlyData(6),
    ]);

    return NextResponse.json({ stats, expensesByCategory, monthlyData });
  } catch {
    return NextResponse.json({ error: "Error al obtener datos del dashboard" }, { status: 500 });
  }
}
