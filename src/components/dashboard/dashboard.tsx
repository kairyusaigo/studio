"use client"

import React, { useState, useMemo } from "react"
import type { FinancialPlan, FIMetrics, ChartDataPoint } from "@/lib/types"
import { INITIAL_FINANCIAL_PLAN } from "@/lib/constants"
import { calculateFiData } from "@/lib/fi-calculations"

import { SidebarProvider } from "@/components/ui/sidebar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import {
  TrendingUp,
  Target,
  Calendar,
  Wallet,
  Landmark,
  PiggyBank,
} from "lucide-react"

import Header from "./header"
import ControlPanel from "./control-panel"
import StatCard from "./stat-card"
import GrowthChart from "./growth-chart"
import BudgetTracker from "./budget-tracker"

export default function Dashboard() {
  const [plan, setPlan] = useState<FinancialPlan>(INITIAL_FINANCIAL_PLAN)

  const { chartData, metrics } = useMemo(() => calculateFiData(plan), [plan])

  const fiMetrics: FIMetrics = metrics

  return (
    <SidebarProvider>
      <ControlPanel plan={plan} setPlan={setPlan} />
      <div className="flex-1">
        <Header />
        <main className="p-4 md:p-6 lg:p-8 space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <StatCard
              title="Independence Year"
              value={fiMetrics.fiYear || "N/A"}
              icon={<Calendar />}
              description="The year you're projected to reach FI."
            />
            <StatCard
              title="FI Goal Progress"
              value={`${fiMetrics.fiProgress.toFixed(1)}%`}
              icon={<Target />}
              description="Your progress towards your FI number."
              progress={fiMetrics.fiProgress}
            />
            <StatCard
              title="FI Number"
              value={fiMetrics.fiNumber}
              icon={<TrendingUp />}
              description="25x your projected annual expenses at retirement."
            />
            <StatCard
              title="Current Net Worth"
              value={fiMetrics.currentNetWorth}
              icon={<Wallet />}
              description="Your current estimated net worth."
            />
             <StatCard
              title="Projected Nest Egg"
              value={fiMetrics.projectedNestEgg}
              icon={<Landmark />}
              description={`At age ${fiMetrics.retirementAge}`}
            />
             <StatCard
              title="Years to FI"
              value={fiMetrics.yearsToFi ? `${fiMetrics.yearsToFi} years` : 'N/A'}
              icon={<PiggyBank />}
              description="Time until you reach financial independence."
            />
          </div>
          <Tabs defaultValue="forecast">
            <TabsList>
              <TabsTrigger value="forecast">Growth Forecast</TabsTrigger>
              <TabsTrigger value="budget">Budget & Expenses</TabsTrigger>
            </TabsList>
            <TabsContent value="forecast">
              <Card>
                <CardContent className="pt-6">
                  <GrowthChart data={chartData} />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="budget">
              <BudgetTracker />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </SidebarProvider>
  )
}
