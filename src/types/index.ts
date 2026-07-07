export type TransactionType = "income" | "expense";

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  createdAt: Date;
  _count?: { transactions: number };
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  date: Date;
  categoryId: string;
  category: Category;
  createdAt: Date;
}

export interface DashboardStats {
  totalBalance: number;
  totalIncome: number;
  totalExpense: number;
  transactionCount: number;
}

export interface ExpenseByCategory {
  categoryId: string;
  categoryName: string;
  color: string;
  total: number;
  percentage: number;
}

export interface MonthlyData {
  month: string;
  income: number;
  expense: number;
  balance: number;
}

export interface TransactionFilters {
  search?: string;
  categoryId?: string;
  type?: TransactionType | "";
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface PaginatedTransactions {
  data: Transaction[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ReportData {
  topExpenseCategory: { name: string; total: number; color: string } | null;
  avgMonthlyExpenses: number;
  avgMonthlyIncome: number;
  balanceByMonth: MonthlyData[];
  top10Expenses: Transaction[];
}

export interface CreateCategoryInput {
  name: string;
  color: string;
  icon: string;
}

export interface CreateTransactionInput {
  type: TransactionType;
  amount: number;
  description: string;
  date: string;
  categoryId: string;
}

export interface CreditCardCharge {
  id: string;
  creditCardId: string;
  monthKey: string;
  description: string;
  amount: number;
  currentInstallment: number | null;
  totalInstallments: number | null;
  sortOrder: number;
  createdAt: Date;
}

export interface CreditCardWithCharges {
  id: string;
  name: string;
  color: string;
  sortOrder: number;
  charges: CreditCardCharge[];
  subtotal: number;
}

export interface CreditCardOverview {
  monthKey: string;
  cards: CreditCardWithCharges[];
  grandTotal: number;
  salary: number | null;
  remainder: number | null;
}

export interface CreateCreditCardInput {
  name: string;
  color: string;
}

export interface CreateCreditCardChargeInput {
  creditCardId: string;
  monthKey: string;
  description: string;
  amount: number;
  currentInstallment?: number | null;
  totalInstallments?: number | null;
}

export interface GenerateNextMonthResult {
  sourceMonthKey: string;
  targetMonthKey: string;
  created: number;
  skipped: number;
}
