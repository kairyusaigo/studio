
import type { FinancialPlan, ChartDataPoint, FIMetrics, AssetSnapshot } from './types';
import { sortedUniqBy } from 'lodash';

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

export function calculateFiData(plan: FinancialPlan, snapshots: AssetSnapshot[] | null): { chartData: ChartDataPoint[]; metrics: FIMetrics } {
  
  const projectionData: ChartDataPoint[] = [];

  const currentAssets = plan.assets.reduce((sum, asset) => sum + asset.amount, 0);
  const currentDebts = plan.debts.reduce((sum, debt) => sum + debt.amount, 0);
  let projectionNetWorth = currentAssets - currentDebts;
  
  let annualExpenses = plan.monthlyExpenses * 12;

  const monthlyContribution = plan.monthlyTakeHomeIncome - plan.monthlyExpenses;
  const monthlyGrowthRate = plan.investmentGrowthRate / 100 / 12;
  const annualInflationRate = plan.inflationRate / 100;

  let fiYear: number | null = null;
  let yearsToFi: number | null = null;
  let fiDateLabel: string | null = null;
  
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  let monthsAfterFi = 0;
  const totalMonthsToProject = MAX_YEARS_TO_PROJECT * 12;

  // Add initial state for projection
  projectionData.push({
    label: new Date(currentYear, currentMonth).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    year: currentYear,
    age: plan.currentAge,
    projection: projectionNetWorth,
    netWorth: null, // Actual net worth will be merged later
    fiNumber: annualExpenses * FI_MULTIPLE,
    isFi: projectionNetWorth >= (annualExpenses * FI_MULTIPLE),
  });

  for (let monthIndex = 1; monthIndex <= totalMonthsToProject; monthIndex++) {
    const newDate = new Date(currentYear, currentMonth + monthIndex);
    const year = newDate.getFullYear();
    const age = plan.currentAge + Math.floor(monthIndex / 12);
    
    // Compounding net worth monthly
    projectionNetWorth = projectionNetWorth * (1 + monthlyGrowthRate) + monthlyContribution;
    
    // Compounding expenses annually for FI number calculation
    const yearsElapsed = monthIndex / 12;
    const inflationAdjustedAnnualExpenses = (plan.monthlyExpenses * 12) * Math.pow(1 + annualInflationRate, yearsElapsed);
    const currentFiNumber = inflationAdjustedAnnualExpenses * FI_MULTIPLE;

    const isFi = projectionNetWorth >= currentFiNumber;
    const dateLabel = newDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

    projectionData.push({
      label: dateLabel,
      year,
      age,
      projection: projectionNetWorth,
      netWorth: null,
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

  // Combine snapshot data with projection data
  const snapshotDataPoints = (snapshots || []).map(s => ({
    label: new Date(s.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    year: new Date(s.date).getFullYear(),
    age: 0, // We don't have age for historical snapshots, maybe calculate?
    netWorth: s.netWorth,
    projection: null,
    fiNumber: null,
    isFi: false
  }));

  const combinedData = [...projectionData, ...snapshotDataPoints];
  const mergedData = sortedUniqBy(combinedData.sort((a,b) => new Date(a.label).getTime() - new Date(b.label).getTime()), d => d.label)
  
  const chartData = mergedData.map(d => {
     const correspondingProjection = projectionData.find(p => p.label === d.label);
     const correspondingSnapshot = snapshotDataPoints.find(s => s.label === d.label);

     return {
        ...d,
        projection: correspondingProjection?.projection ?? null,
        fiNumber: correspondingProjection?.fiNumber ?? null,
        netWorth: correspondingSnapshot?.netWorth ?? null,
        age: correspondingProjection?.age ?? d.age,
        isFi: correspondingProjection?.isFi ?? false,
     }
  }).filter(d => d.projection !== null); // Only show points where we have a projection

  
  const initialNetWorth = currentAssets - currentDebts;
  const latestSnapshotNetWorth = snapshots?.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]?.netWorth ?? initialNetWorth;

  const initialFiNumber = (plan.monthlyExpenses * 12) * FI_MULTIPLE;
  const fiDataPoint = chartData.find(d => d.isFi);
  const retirementAge = fiDataPoint?.age;
  const finalFiNumber = fiDataPoint?.fiNumber ?? chartData[chartData.length - 1]?.fiNumber;

  const fiProgress = Math.min((latestSnapshotNetWorth / initialFiNumber) * 100, 100);

  const metrics: FIMetrics = {
    fiYear,
    yearsToFi,
    fiProgress,
    retirementAge,
    currentNetWorth: formatCurrency(latestSnapshotNetWorth, 0),
    fiNumber: formatCurrency(finalFiNumber, 0),
    fiDateLabel: fiDateLabel,
  };

  return { chartData, metrics };
}
