
"use client"

import type { ChartDataPoint } from "@/lib/types"
import { useState, useMemo } from "react";
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Label,
  Brush
} from "recharts"
import {
  ChartContainer,
  ChartTooltipContent,
  ChartLegendContent,
  type ChartConfig
} from "@/components/ui/chart"
import { formatCurrency } from "@/lib/fi-calculations"

type GrowthChartProps = {
  data: ChartDataPoint[]
}

const chartConfig = {
  netWorth: {
    label: "Actual Net Worth",
    color: "hsl(var(--chart-1))",
  },
  projection: {
    label: "Projection",
    color: "hsl(var(--chart-2))",
  },
  fiNumber: {
    label: "FI Target",
    color: "hsl(var(--destructive))",
  },
} satisfies ChartConfig

// Function to get ticks for the X-axis to display years nicely
const getYearTicks = (data: ChartDataPoint[], startIndex: number, endIndex: number) => {
    if (!data || data.length === 0) return [];
    
    const visibleData = data.slice(startIndex, endIndex + 1);
    const uniqueYears = Array.from(new Set(visibleData.map(d => d.year)));
    const visibleRangeInMonths = visibleData.length;

    let labels = [];

    if (visibleRangeInMonths <= 24) { // Zoomed in to 2 years or less, show months
        const monthStep = visibleRangeInMonths <= 12 ? 1 : 2;
        for(let i = 0; i < visibleData.length; i += monthStep) {
            labels.push(visibleData[i].label);
        }
    } else { // Zoomed out, show years
        const maxLabels = 10;
        const yearStep = Math.ceil(uniqueYears.length / maxLabels) || 1;
        
        let lastYear = -Infinity;
        uniqueYears.forEach((year, i) => {
            if (year >= lastYear + yearStep || i === 0 || i === uniqueYears.length - 1) {
                const firstEntryOfYear = visibleData.find(d => d.year === year);
                if (firstEntryOfYear) {
                    labels.push(firstEntryOfYear.label);
                    lastYear = year;
                }
            }
        });
    }
    
    // Ensure first and last are always there
    if (visibleData.length > 0) {
        const firstLabel = visibleData[0].label;
        const lastLabel = visibleData[visibleData.length - 1].label;
        if (!labels.includes(firstLabel)) {
            labels.unshift(firstLabel);
        }
        if (!labels.includes(lastLabel)) {
            labels.push(lastLabel);
        }
    }
    
    return labels;
};


export default function GrowthChart({ data }: GrowthChartProps) {
  const [brushDomain, setBrushDomain] = useState<[number, number] | undefined>(
    () => {
      if (data.length === 0) return undefined;
      const endIndex = Math.min(240, data.length - 1);
      return [0, endIndex];
    }
  );

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[400px] text-muted-foreground">
        Enter your financial data to see your growth projection.
      </div>
    )
  }
  
  const handleBrushChange = (newDomain: any) => {
    if (newDomain) {
      setBrushDomain([newDomain.startIndex, newDomain.endIndex]);
    }
  };

  const fiDataPoint = data.find(d => d.isFi);
  const fiLabel = fiDataPoint?.label;

  const startIndex = brushDomain?.[0] ?? 0;
  const endIndex = brushDomain?.[1] ?? data.length - 1;
  const yearTicks = useMemo(() => getYearTicks(data, startIndex, endIndex), [data, startIndex, endIndex]);
  const visibleRangeInMonths = (endIndex - startIndex + 1);
  const visibleData = data.slice(startIndex, endIndex + 1);
  const firstVisibleLabel = visibleData[0]?.label;
  const lastVisibleLabel = visibleData[visibleData.length - 1]?.label;


  return (
    <div className="h-[500px] w-full">
      <ChartContainer config={chartConfig} className="w-full h-full">
        <ResponsiveContainer>
          <ComposedChart
            data={data}
            margin={{
              top: 30,
              right: 20,
              bottom: 40,
              left: 20,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              ticks={yearTicks}
              tickFormatter={(label) => {
                  if (visibleRangeInMonths <= 24) {
                      if (label === firstVisibleLabel || label === lastVisibleLabel) {
                          return label; // Show full "Mon Year"
                      }
                      return label.split(' ')[0]; // Show only "Mon"
                  }
                  const point = data.find(d => d.label === label);
                  return point ? point.year.toString() : '';
              }}
              domain={[data[startIndex]?.label, data[endIndex]?.label]}
              type="category"
            />
            <YAxis
              tickFormatter={(value) => formatCurrency(value as number, 0)}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={80}
            />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              content={({ active, payload, label }) => {
                const dataPoint = data.find(d => d.label === label);
                if (active && dataPoint) {
                  return (
                    <div className="rounded-lg border bg-background p-2.5 shadow-sm text-sm">
                      <p className="font-medium mb-1.5">{`Age: ${dataPoint.age} (${dataPoint.label})`}</p>
                      <div className="space-y-1">
                        { dataPoint.netWorth !== null && typeof dataPoint.netWorth !== 'undefined' &&
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="w-2.5 h-2.5 rounded-full mr-2" style={{backgroundColor: chartConfig.netWorth.color}}/>
                            <span>{chartConfig.netWorth.label}:</span>
                          </div>
                          <span className="font-bold ml-4">{formatCurrency(dataPoint.netWorth)}</span>
                        </div>
                        }
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="w-2.5 h-2.5 rounded-full mr-2" style={{backgroundColor: chartConfig.projection.color}}/>
                            <span>{chartConfig.projection.label}:</span>
                          </div>
                          <span className="font-bold ml-4">{formatCurrency(dataPoint.projection)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="w-2.5 h-2.5 rounded-full mr-2" style={{backgroundColor: chartConfig.fiNumber.color}}/>
                            <span>{chartConfig.fiNumber.label}:</span>
                          </div>
                          <span className="font-bold ml-4">{formatCurrency(dataPoint.fiNumber)}</span>
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend verticalAlign="top" content={<ChartLegendContent />} />
             <defs>
                <linearGradient id="colorProjection" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0}/>
                </linearGradient>
              </defs>
            <Line
              type="monotone"
              dataKey="netWorth"
              stroke="hsl(var(--chart-1))"
              strokeWidth={3}
              dot={false}
              name={chartConfig.netWorth.label}
              connectNulls
            />
            <Area
              type="monotone"
              dataKey="projection"
              stroke="hsl(var(--chart-2))"
              strokeWidth={2}
              fill="url(#colorProjection)"
              name={chartConfig.projection.label}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="fiNumber"
              stroke="hsl(var(--destructive))"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              name={chartConfig.fiNumber.label}
            />

            {fiLabel && (
              <ReferenceLine x={fiLabel} stroke="hsl(var(--accent-foreground))" strokeDasharray="3 3">
                <Label value={`FI Date: ${fiLabel}`} position="insideTop" fill="hsl(var(--accent-foreground))" fontSize={12} dy={-15} />
              </ReferenceLine>
            )}
            <Brush
              dataKey="label"
              height={30}
              stroke="hsl(var(--primary))"
              startIndex={brushDomain?.[0]}
              endIndex={brushDomain?.[1]}
              onChange={handleBrushChange}
              tickFormatter={(index) => data[index]?.year.toString() ?? ""}
              travellerWidth={10}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  )
}

    