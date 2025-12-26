export type FinancialPlan = {
  id?: string;
  userId?: string;
  currentSavings: number;
  monthlyTakeHomeIncome: number;
  monthlyExpenses: number;
  currentAge: number;
  investmentGrowthRate: number; // as a percentage
  inflationRate: number; // as a percentage
};

export type ChartDataPoint = {
  label: string;
  year: number;
  age: number;
  netWorth: number;
  fiNumber: number;
  isFi: boolean;
};

export type FIMetrics = {
  fiYear: number | null;
  yearsToFi: number | null;
  fiProgress: number;
  retirementAge: number | undefined;
  currentNetWorth: string;
  fiNumber: string;
  fiDateLabel: string | null;
};

export type Transaction = {
    id: string;
    userId: string;
    date: string;
    description: string;
    category: string;
    amount: number;
};
