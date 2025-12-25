import type { FinancialPlan, ChartDataPoint, FIMetrics } from './types';

const FI_MULTIPLE = 25; // Standard 4% rule (1 / 0.04)
const MAX_YEARS_TO_PROJECT = 50;
const YEARS_PAST_FI = 5;

export function formatCurrency(amount: number, fractionDigits = 2): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(amount);
}

export function formatNumber(num: number, fractionDigits = 0): string {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(num);
  }

export function calculateFiData(plan: FinancialPlan): { chartData: ChartDataPoint[]; metrics: FIMetrics } {
  const chartData: ChartDataPoint[] = [];
  let currentNetWorth = plan.currentSavings;
  let fiNumber = plan.annualExpenses * FI_MULTIPLE;

  const monthlyContribution = plan.monthlyContribution;
  const monthlyGrowthRate = plan.investmentGrowthRate / 100 / 12;
  const monthlyInflationRate = plan.inflationRate / 100 / 12;

  let fiYear: number | null = null;
  let yearsToFi: number | null = null;
  
  const currentYear = new Date().getFullYear();
  let yearsAfterFi = 0;

  for (let yearIndex = 0; yearIndex <= MAX_YEARS_TO_PROJECT; yearIndex++) {
    const year = currentYear + yearIndex;
    const age = plan.currentAge + yearIndex;
    
    let yearEndNetWorth = currentNetWorth;
    let yearEndFiNumber = fiNumber;

    if (yearIndex > 0) {
      for (let month = 0; month < 12; month++) {
        yearEndNetWorth = yearEndNetWorth * (1 + monthlyGrowthRate) + monthlyContribution;
        yearEndFiNumber = yearEndFiNumber * (1 + monthlyInflationRate);
      }
    }
    
    const isFi = yearEndNetWorth >= yearEndFiNumber;

    chartData.push({
      year,
      age,
      netWorth: yearIndex === 0 ? plan.currentSavings : yearEndNetWorth,
      fiNumber: yearIndex === 0 ? plan.annualExpenses * FI_MULTIPLE : yearEndFiNumber,
      isFi,
    });

    if (isFi && !fiYear) {
      fiYear = year;
      yearsToFi = yearIndex;
    }

    if (fiYear) {
        yearsAfterFi++;
        if (yearsAfterFi > YEARS_PAST_FI) {
            break;
        }
    }

    currentNetWorth = yearEndNetWorth;
    fiNumber = yearEndFiNumber;
  }
  
  const fiDataPoint = chartData.find(d => d.isFi);
  const retirementAge = fiDataPoint?.age ?? plan.currentAge + MAX_YEARS_TO_PROJECT;
  const finalFiNumber = fiDataPoint?.fiNumber ?? chartData[chartData.length - 1].fiNumber;

  const initialFiNumber = plan.annualExpenses * FI_MULTIPLE;
  const fiProgress = Math.min((plan.currentSavings / initialFiNumber) * 100, 100);

  const metrics: FIMetrics = {
    fiYear,
    yearsToFi,
    fiProgress,
    retirementAge,
    currentNetWorth: formatCurrency(plan.currentSavings, 0),
    fiNumber: formatCurrency(finalFiNumber, 0),
    projectedNestEgg: formatCurrency(chartData[chartData.length-1].netWorth, 0),
  };

  return { chartData, metrics };
}
