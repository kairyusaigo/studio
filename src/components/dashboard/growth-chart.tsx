
"use client"

import type { ChartDataPoint } from "@/lib/types"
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
    label: "Net Worth",
    color: "hsl(var(--primary))",
  },
  fiNumber: {
    label: "FI Target",
    color: "hsl(var(--destructive))",
  },
} satisfies ChartConfig

export default function GrowthChart({ data }: GrowthChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[400px] text-muted-foreground">
        Enter your financial data to see your growth projection.
      </div>
    )
  }

  const fiDataPoint = data.find(d => d.isFi);
  const fiAge = fiDataPoint?.age;
  const fiYear = fiDataPoint?.year;

  return (
    <ChartContainer config={chartConfig} className="h-[500px] w-full">
      <ResponsiveContainer>
        <ComposedChart
          data={data}
          margin={{
            top: 20,
            right: 20,
            bottom: 40,
            left: 20,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="age"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={(value) => `Age ${value}`}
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
              const data = payload?.[0]?.payload;
              if (active && data) {
                return (
                  <div className="rounded-lg border bg-background p-2.5 shadow-sm text-sm">
                    <p className="font-medium mb-1.5">{`Age: ${label} (${data.year})`}</p>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-2.5 h-2.5 rounded-full mr-2" style={{backgroundColor: chartConfig.netWorth.color}}/>
                          <span>{chartConfig.netWorth.label}:</span>
                        </div>
                        <span className="font-bold ml-4">{formatCurrency(data.netWorth)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-2.5 h-2.5 rounded-full mr-2" style={{backgroundColor: chartConfig.fiNumber.color}}/>
                          <span>{chartConfig.fiNumber.label}:</span>
                        </div>
                        <span className="font-bold ml-4">{formatCurrency(data.fiNumber)}</span>
                      </div>
                    </div>
                  </div>
                );
              }
              return null;
            }}
          />
          <Legend content={<ChartLegendContent />} />
          <defs>
              <linearGradient id="colorNetWorth" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
          <Area
            type="monotone"
            dataKey="netWorth"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            fill="url(#colorNetWorth)"
            name="Net Worth"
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
          {fiAge && (
            <ReferenceLine x={fiAge} stroke="hsl(var(--accent-foreground))" strokeDasharray="3 3">
              <Label value={`FI Year: ${fiYear}`} position="insideTop" fill="hsl(var(--accent-foreground))" fontSize={12} dy={-15} />
            </ReferenceLine>
          )}
           <Brush
            dataKey="age"
            height={30}
            stroke="hsl(var(--primary))"
            startIndex={0}
            endIndex={Math.min(20, data.length - 1)}
            tickFormatter={(value) => `${value}`}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
