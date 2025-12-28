
"use client"

import React, { useState, useMemo, useEffect } from "react"
import type { FinancialPlan, FIMetrics, AssetSnapshot } from "@/lib/types"
import { INITIAL_FINANCIAL_PLAN } from "@/lib/constants"
import { calculateFiData } from "@/lib/fi-calculations"
import { useDoc, useUser, useFirestore, useMemoFirebase, setDocumentNonBlocking, useCollection } from "@/firebase"
import { doc, collection } from "firebase/firestore"
import { debounce } from 'lodash';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  TrendingUp,
  Calendar,
  Wallet,
  PiggyBank,
} from "lucide-react"
import Header from "./header"
import StatCard from "./stat-card"
import GrowthChart from "./growth-chart"
import { Skeleton } from "../ui/skeleton"
import FinancialPlanForm from "./financial-plan-form"

const debouncedSetDocument = debounce(setDocumentNonBlocking, 1000);


export default function Dashboard() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [plan, setPlan] = useState<FinancialPlan>(INITIAL_FINANCIAL_PLAN);

  const planRef = useMemoFirebase(() => {
      if (!user) return null;
      return doc(firestore, `users/${user.uid}/financialPlans/main`);
  }, [firestore, user]);

  const { data: planData, isLoading: isPlanLoading } = useDoc<FinancialPlan>(planRef);

  const snapshotsRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, `users/${user.uid}/assetSnapshots`);
  }, [firestore, user]);

  const { data: assetSnapshots, isLoading: areSnapshotsLoading } = useCollection<AssetSnapshot>(snapshotsRef);

  useEffect(() => {
    if (user && planData) {
      setPlan(planData);
    } else if (user && !isPlanLoading && !planData) {
      // If user is logged in but has no plan, create one
      setDocumentNonBlocking(planRef!, { ...INITIAL_FINANCIAL_PLAN, userId: user.uid }, { merge: true });
    } else if (!user && !isUserLoading) {
      // If user is not logged in, use initial local plan
      setPlan(INITIAL_FINANCIAL_PLAN);
    }
  }, [planData, user, isUserLoading, planRef]);
  
  const handleSetPlan = (newPlan: Partial<FinancialPlan>) => {
    const updatedPlan = { ...plan, ...newPlan };
    setPlan(updatedPlan);
    if (planRef && user) {
      debouncedSetDocument(planRef, updatedPlan, { merge: true });
    }
  };

  const { chartData, metrics } = useMemo(() => calculateFiData(plan, assetSnapshots), [plan, assetSnapshots]);

  const fiMetrics: FIMetrics = metrics

  if (isUserLoading || isPlanLoading || areSnapshotsLoading) {
     return (
       <div className="flex flex-col h-screen bg-background">
        <Header />
        <div className="grid lg:grid-cols-3 xl:grid-cols-4 gap-6 p-4 md:p-6 lg:p-8">
            <div className="lg:col-span-2 xl:col-span-3 space-y-6">
                <Skeleton className="h-[500px] w-full" />
                <Skeleton className="h-[500px] w-full" />
            </div>
            <div className="space-y-6">
                <Skeleton className="h-[125px] w-full" />
                <Skeleton className="h-[125px] w-full" />
                <Skeleton className="h-[125px] w-full" />
                <Skeleton className="h-[125px] w-full" />
            </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex-1">
        <Header />
        <main className="p-4 md:p-6 lg:p-8">
          <div className="grid lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 xl:col-span-3 space-y-6">
              <Card>
                <CardHeader>
                    <CardTitle>Growth Forecast</CardTitle>
                </CardHeader>
                <CardContent>
                    <GrowthChart data={chartData} />
                </CardContent>
              </Card>
              <FinancialPlanForm plan={plan} setPlan={handleSetPlan} />
            </div>
            
            {/* Stats Sidebar */}
            <div className="space-y-6">
              <StatCard
                title="Independence Date"
                value={fiMetrics.fiDateLabel || "N/A"}
                icon={<Calendar />}
                description="The date you're projected to reach FI."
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
                title="Years to FI"
                value={fiMetrics.yearsToFi ? `${fiMetrics.yearsToFi.toFixed(1)} years` : 'N/A'}
                icon={<PiggyBank />}
                description="Time until you reach financial independence."
              />
            </div>
          </div>
        </main>
      </div>
    </>
  )
}

    