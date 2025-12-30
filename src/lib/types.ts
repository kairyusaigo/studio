
export type Asset = {
  name: string;
  amount: number;
  type: 'Stock' | 'Bond' | 'Property' | 'Cash' | 'Gold' | 'Insurance' | 'Other';
  expectedReturn: number;
};

export type Debt = {
  name: string;
  amount: number;
};

export type FinancialPlan = {
  id?: string;
  userId?: string;
  assets: Asset[];
  debts: Debt[];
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
  projection: number | null;
  netWorth: number | null;
  fiNumber: number | null;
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

export type AssetSnapshot = {
    id?: string;
    userId: string;
    date: string;
    assets: Asset[];
    debts: Debt[];
    netWorth: number;
};

    
