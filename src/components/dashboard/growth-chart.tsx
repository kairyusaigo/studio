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
} from "recharts"
import {
  ChartContainer,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig
} from "@/components/ui/chart"
import { formatCurrency, formatNumber } from "@/lib/fi-calculations"

type GrowthChartProps = {
  data: ChartDataPoint[]
}

const chartConfig = {
  netWorth: {
    label: "Net Worth",
    color: "hsl(var(--primary))",
  },
  fiNumber: {
    label: "FI Number",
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
  const fiYear = fiDataPoint?.year;

  return (
    <ChartContainer config={chartConfig} className="h-[400px] w-full">
      <ResponsiveContainer>
        <ComposedChart
          data={data}
          margin={{
            top: 20,
            right: 20,
            bottom: 20,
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
            tickFormatter={(value) => formatCurrency(value as number, 0).replace('$', '$/')}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            width={80}
          />
          <Tooltip
            cursor={{ strokeDasharray: '3 3' }}
            content={<ChartTooltipContent 
                formatter={(value, name) => (
                    <div className="flex flex-col">
                        <span className="text-sm font-medium">{name === 'netWorth' ? 'Net Worth' : 'FI Number'}</span>
                        <span className="text-lg font-bold">{formatCurrency(value as number)}</span>
                    </div>
                )}
                labelFormatter={(label, payload) => `Age ${label}`}
            />}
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
            name="FI Number"
          />
          {fiYear && (
            <ReferenceLine x={data.find(d => d.year === fiYear)?.age} stroke="hsl(var(--accent-foreground))" strokeDasharray="3 3">
              <Legend
                content={() => (
                  <text x={0} y={0} dy={-4} dx={4} fontSize={12} textAnchor="start" fill="hsl(var(--foreground))">
                    FI Year: {fiYear}
                  </text>
                )}
              />
            </ReferenceLine>
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
