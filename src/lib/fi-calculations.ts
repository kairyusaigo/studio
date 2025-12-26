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
  const initialAnnualExpenses = plan.monthlyExpenses * 12;
  let currentNetWorth = plan.currentSavings;
  let currentFiNumber = initialAnnualExpenses * FI_MULTIPLE;

  const monthlyContribution = plan.monthlyTakeHomeIncome - plan.monthlyExpenses;
  const monthlyGrowthRate = plan.investmentGrowthRate / 100 / 12;
  const monthlyInflationRate = plan.inflationRate / 100 / 12;

  let fiYear: number | null = null;
  let yearsToFi: number | null = null;
  let fiDateLabel: string | null = null;
  
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  let monthsAfterFi = 0;
  const totalMonthsToProject = MAX_YEARS_TO_PROJECT * 12;

  // Add initial state
  chartData.push({
    label: new Date(currentYear, currentMonth).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    year: currentYear,
    age: plan.currentAge,
    netWorth: currentNetWorth,
    fiNumber: currentFiNumber,
    isFi: currentNetWorth >= currentFiNumber,
  });

  for (let monthIndex = 1; monthIndex <= totalMonthsToProject; monthIndex++) {
    const newDate = new Date(currentYear, currentMonth + monthIndex);
    const year = newDate.getFullYear();
    const month = newDate.getMonth();
    const age = plan.currentAge + Math.floor(monthIndex / 12) + (month > currentMonth % 12 ? (monthIndex %12 > 0 ? 1 : 0) : 0);
    
    currentNetWorth = currentNetWorth * (1 + monthlyGrowthRate) + monthlyContribution;
    currentFiNumber = currentFiNumber * (1 + monthlyInflationRate);
    
    const isFi = currentNetWorth >= currentFiNumber;
    const dateLabel = newDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

    chartData.push({
      label: dateLabel,
      year,
      age,
      netWorth: currentNetWorth,
      fiNumber: currentFiNumber,
      isFi,
    });

    if (isFi && !fiYear) {
      fiYear = year;
      yearsToFi = monthIndex / 12;
      fiDateLabel = dateLabel;
    }
    
    if (fiDateLabel) {
      monthsAfterFi++;
      if (monthsAfterFi > (YEARS_PAST_FI * 12)) {
          break;
      }
    }
  }
  
  const fiDataPoint = chartData.find(d => d.isFi);
  const retirementAge = fiDataPoint?.age;
  const finalFiNumber = fiDataPoint?.fiNumber ?? chartData[chartData.length - 1].fiNumber;

  const fiProgress = Math.min((plan.currentSavings / currentFiNumber) * 100, 100);

  const metrics: FIMetrics = {
    fiYear,
    yearsToFi,
    fiProgress,
    retirementAge,
    currentNetWorth: formatCurrency(plan.currentSavings, 0),
    fiNumber: formatCurrency(finalFiNumber, 0),
    fiDateLabel: fiDateLabel,
  };

  return { chartData, metrics };
}
