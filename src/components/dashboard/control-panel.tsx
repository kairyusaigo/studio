"use client"

import type React from 'react'
import type { FinancialPlan } from '@/lib/types'
import {
  CircleDollarSign,
  Landmark,
  PiggyBank,
  Users,
  TrendingUp,
  PanelLeft,
} from 'lucide-react'

import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar'
import { Input } from '../ui/input'
import { formatCurrency, formatNumber } from '@/lib/fi-calculations'
import { Button } from '../ui/button'

type ControlPanelProps = {
  plan: FinancialPlan
  setPlan: React.Dispatch<React.SetStateAction<FinancialPlan>>
}

function Section({
  title,
  icon,
  children,
}: {
  title: string
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel className="flex items-center gap-2">
        {icon}
        {title}
      </SidebarGroupLabel>
      <div className="space-y-4 p-2">{children}</div>
    </SidebarGroup>
  )
}

function SliderControl({
  label,
  value,
  onValueChange,
  min,
  max,
  step,
  format,
  inputId
}: {
  label: string
  value: number
  onValueChange: (value: number[]) => void
  min: number
  max: number
  step: number
  format: (value: number) => string
  inputId: string
}) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <Label htmlFor={inputId} className="text-sm font-medium">
          {label}
        </Label>
        <span className="text-sm font-semibold text-primary">{format(value)}</span>
      </div>
      <Slider
        id={inputId}
        value={[value]}
        onValueChange={onValueChange}
        min={min}
        max={max}
        step={step}
      />
    </div>
  )
}

export default function ControlPanel({ plan, setPlan }: ControlPanelProps) {
  const { state, setOpen } = useSidebar()
  const isCollapsed = state === "collapsed";

  return (
    <Sidebar collapsible='icon'>
      <SidebarHeader>
        <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Financial Plan</h2>
            <Button variant="ghost" size="icon" onClick={() => setOpen(false)} className={isCollapsed ? 'hidden' : ''}>
                <PanelLeft />
            </Button>
        </div>
        <p className="text-sm text-sidebar-foreground/70">
          Adjust your plan to see your financial future.
        </p>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        <Section title="Current Finances" icon={<Landmark />}>
           <div className="space-y-2">
             <Label htmlFor="current-savings">Current Savings</Label>
             <div className="relative">
                <CircleDollarSign className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    id="current-savings"
                    type="number"
                    value={plan.currentSavings}
                    onChange={(e) => setPlan({ ...plan, currentSavings: Number(e.target.value) })}
                    className="pl-8"
                    placeholder="e.g. 50000"
                />
             </div>
           </div>
          <SliderControl
            label="Monthly Contribution"
            inputId="monthly-contribution"
            value={plan.monthlyContribution}
            onValueChange={([v]) => setPlan({ ...plan, monthlyContribution: v })}
            min={0}
            max={10000}
            step={100}
            format={formatCurrency}
          />
        </Section>
        
        <SidebarSeparator />

        <Section title="Retirement Goal" icon={<PiggyBank />}>
          <SliderControl
            label="Annual Expenses"
            inputId="annual-expenses"
            value={plan.annualExpenses}
            onValueChange={([v]) => setPlan({ ...plan, annualExpenses: v })}
            min={10000}
            max={200000}
            step={1000}
            format={formatCurrency}
          />
        </Section>

        <SidebarSeparator />

        <Section title="Demographics" icon={<Users />}>
          <SliderControl
            label="Current Age"
            inputId="current-age"
            value={plan.currentAge}
            onValueChange={([v]) => setPlan({ ...plan, currentAge: v })}
            min={18}
            max={70}
            step={1}
            format={(v) => `${v} years`}
          />
        </Section>

        <SidebarSeparator />

        <Section title="Market Assumptions" icon={<TrendingUp />}>
          <SliderControl
            label="Investment Growth"
            inputId="investment-growth"
            value={plan.investmentGrowthRate}
            onValueChange={([v]) => setPlan({ ...plan, investmentGrowthRate: v })}
            min={0}
            max={15}
            step={0.1}
            format={(v) => `${v.toFixed(1)}%`}
          />
          <SliderControl
            label="Inflation Rate"
            inputId="inflation-rate"
            value={plan.inflationRate}
            onValueChange={([v]) => setPlan({ ...plan, inflationRate: v })}
            min={0}
            max={10}
            step={0.1}
            format={(v) => `${v.toFixed(1)}%`}
          />
        </Section>
      </SidebarContent>
    </Sidebar>
  )
}
