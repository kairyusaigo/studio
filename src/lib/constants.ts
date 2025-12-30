import type { FinancialPlan } from './types';

export const INITIAL_FINANCIAL_PLAN: FinancialPlan = {
  assets: [
    { name: 'Checking Account', amount: 5000, type: 'Cash', expectedReturn: 0.5 },
    { name: 'Savings Account', amount: 20000, type: 'Cash', expectedReturn: 2 },
    { name: '401(k)', amount: 25000, type: 'Stock', expectedReturn: 7 },
  ],
  debts: [
    { name: 'Student Loan', amount: 10000 },
  ],
  monthlyTakeHomeIncome: 5000,
  monthlyExpenses: 3000,
  currentAge: 30,
  investmentGrowthRate: 7,
  inflationRate: 3,
};
