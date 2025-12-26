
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
  Label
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
    label: "Independence Target",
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
    <ChartContainer config={chartConfig} className="h-[400px] w-full cursor-grab active:cursor-grabbing">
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
            tickFormatter={(value) => formatCurrency(value as number, 0)}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            width={80}
          />
          <Tooltip
            cursor={{ strokeDasharray: '3 3' }}
            content={
              <ChartTooltipContent
                labelFormatter={(label, payload) => {
                    const data = payload?.[0]?.payload;
                    if (data) {
                      return `Age ${label} (${data.year})`;
                    }
                    return `Age ${label}`;
                  }
                }
                formatter={(value, name, props) => {
                  const item = chartConfig[name as keyof typeof chartConfig];
                  return (
                    <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: item?.color}}></div>
                        <div className="flex flex-1 justify-between">
                            <span>{item?.label}</span>
                            <span className="font-bold">{formatCurrency(value as number)}</span>
                        </div>
                    </div>
                  )
                }}
              />
            }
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
          {fiAge && (
            <ReferenceLine x={fiAge} stroke="hsl(var(--accent-foreground))" strokeDasharray="3 3">
              <Label value={`FI Year: ${fiYear}`} position="insideTop" fill="hsl(var(--accent-foreground))" fontSize={12} dy={-15} />
            </ReferenceLine>
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
