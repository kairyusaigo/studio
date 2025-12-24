"use client"

import React, { useState, useMemo, useEffect } from "react"
import type { FinancialPlan, FIMetrics } from "@/lib/types"
import { INITIAL_FINANCIAL_PLAN } from "@/lib/constants"
import { calculateFiData } from "@/lib/fi-calculations"
import { useDoc, useUser, useFirestore, useMemoFirebase, setDocumentNonBlocking } from "@/firebase"
import { doc } from "firebase/firestore"
import { debounce } from 'lodash';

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
import { Skeleton } from "../ui/skeleton"

const debouncedSetDocument = debounce(setDocumentNonBlocking, 1000);


export default function Dashboard() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [plan, setPlan] = useState<FinancialPlan>(INITIAL_FINANCIAL_PLAN);

  const planRef = useMemoFirebase(() => {
      if (!user) return null;
      return doc(firestore, `users/${user.uid}/financialPlans/main`);
  }, [firestore, user]);

  const { data: planData, isLoading: isPlanLoading } = useDoc<FinancialPlan>(planRef);

  useEffect(() => {
    if (planData) {
      setPlan(planData);
    } else if (user && !isPlanLoading) {
      // Create initial plan if it doesn't exist
      setDocumentNonBlocking(planRef!, { ...INITIAL_FINANCIAL_PLAN, userId: user.uid }, { merge: true });
    }
  }, [planData, user, isPlanLoading, planRef]);
  
  const handleSetPlan = (newPlan: Partial<FinancialPlan>) => {
    const updatedPlan = { ...plan, ...newPlan };
    setPlan(updatedPlan);
    if (planRef) {
      debouncedSetDocument(planRef, updatedPlan, { merge: true });
    }
  };

  const { chartData, metrics } = useMemo(() => calculateFiData(plan), [plan])

  const fiMetrics: FIMetrics = metrics

  if (isPlanLoading || !plan) {
     return (
       <div className="flex flex-col h-screen bg-background">
        <Header />
        <div className="p-4 md:p-6 lg:p-8 space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                <Skeleton className="h-[125px] w-full" />
                <Skeleton className="h-[125px] w-full" />
                <Skeleton className="h-[125px] w-full" />
                <Skeleton className="h-[125px] w-full" />
                <Skeleton className="h-[125px] w-full" />
                <Skeleton className="h-[125px] w-full" />
            </div>
            <Skeleton className="h-[500px] w-full" />
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <ControlPanel plan={plan} setPlan={handleSetPlan} />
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
