import type { FinancialPlan } from './types';

export const INITIAL_FINANCIAL_PLAN: FinancialPlan = {
  assets: [
    { name: 'Checking Account', amount: 5000 },
    { name: 'Savings Account', amount: 20000 },
    { name: '401(k)', amount: 25000 },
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
