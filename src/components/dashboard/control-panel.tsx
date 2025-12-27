"use client"

import type React from 'react'
import type { FinancialPlan, Asset, Debt } from '@/lib/types'
import {
  CircleDollarSign,
  Landmark,
  PiggyBank,
  Users,
  TrendingUp,
  PanelLeft,
  Trash2,
  PlusCircle,
  CreditCard,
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
  useSidebar,
} from '@/components/ui/sidebar'
import { Input } from '../ui/input'
import { formatCurrency } from '@/lib/fi-calculations'
import { Button } from '../ui/button'

type ControlPanelProps = {
  plan: FinancialPlan
  setPlan: (plan: Partial<FinancialPlan>) => void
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

function AccountList<T extends { name: string; amount: number }>({
  title,
  accounts,
  onUpdate,
  onAdd,
  onRemove,
}: {
  title: string
  accounts: T[]
  onUpdate: (index: number, updatedAccount: T) => void
  onAdd: () => void
  onRemove: (index: number) => void
}) {
    const total = accounts.reduce((sum, acc) => sum + acc.amount, 0);

    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center">
                <Label className="font-semibold">{title}</Label>
                <span className="text-sm font-bold text-primary">{formatCurrency(total, 0)}</span>
            </div>
            <div className="space-y-2">
                {accounts.map((account, index) => (
                <div key={index} className="flex items-center gap-2">
                    <Input
                        type="text"
                        value={account.name}
                        onChange={(e) => onUpdate(index, { ...account, name: e.target.value })}
                        placeholder="Account Name"
                        className="h-8 text-xs"
                    />
                    <div className="relative">
                        <CircleDollarSign className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                        <Input
                            type="number"
                            value={account.amount}
                            onChange={(e) => onUpdate(index, { ...account, amount: Number(e.target.value) })}
                             className="h-8 pl-6 text-xs w-28"
                        />
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => onRemove(index)}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
                ))}
            </div>
             <Button variant="outline" size="sm" className="w-full mt-2" onClick={onAdd}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add {title.slice(0,-1)}
            </Button>
        </div>
    )
}

export default function ControlPanel({ plan, setPlan }: ControlPanelProps) {
  const { state, setOpen } = useSidebar()
  const isCollapsed = state === "collapsed";

  const handleAssetUpdate = (index: number, updatedAsset: Asset) => {
    const newAssets = [...plan.assets];
    newAssets[index] = updatedAsset;
    setPlan({ assets: newAssets });
  };

  const handleAddAsset = () => {
    setPlan({ assets: [...plan.assets, { name: '', amount: 0 }] });
  };

  const handleRemoveAsset = (index: number) => {
    const newAssets = plan.assets.filter((_, i) => i !== index);
    setPlan({ assets: newAssets });
  };

  const handleDebtUpdate = (index: number, updatedDebt: Debt) => {
    const newDebts = [...plan.debts];
    newDebts[index] = updatedDebt;
    setPlan({ debts: newDebts });
  };

  const handleAddDebt = () => {
    setPlan({ debts: [...plan.debts, { name: '', amount: 0 }] });
  };

  const handleRemoveDebt = (index: number) => {
    const newDebts = plan.debts.filter((_, i) => i !== index);
    setPlan({ debts: newDebts });
  };

  const netWorth = plan.assets.reduce((sum, asset) => sum + asset.amount, 0) - plan.debts.reduce((sum, debt) => sum + debt.amount, 0);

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
        <Section title="Net Worth" icon={<Landmark />}>
            <div className="p-2 rounded-lg bg-sidebar-accent">
                <div className="flex justify-between items-center">
                    <Label className="text-lg">Total Net Worth</Label>
                    <span className="text-lg font-bold text-primary">{formatCurrency(netWorth, 0)}</span>
                </div>
            </div>
            <AccountList
              title="Assets"
              accounts={plan.assets}
              onUpdate={handleAssetUpdate}
              onAdd={handleAddAsset}
              onRemove={handleRemoveAsset}
            />
            <SidebarSeparator/>
             <AccountList
              title="Debts"
              accounts={plan.debts}
              onUpdate={handleDebtUpdate}
              onAdd={handleAddDebt}
              onRemove={handleRemoveDebt}
            />
        </Section>
        
        <SidebarSeparator />

        <Section title="Cash Flow & Goals" icon={<PiggyBank />}>
             <SliderControl
                label="Monthly Take Home Income"
                inputId="monthly-take-home-income"
                value={plan.monthlyTakeHomeIncome}
                onValueChange={([v]) => setPlan({ monthlyTakeHomeIncome: v })}
                min={0}
                max={20000}
                step={250}
                format={formatCurrency}
            />
          <SliderControl
            label="Monthly Expenses"
            inputId="monthly-expenses"
            value={plan.monthlyExpenses}
            onValueChange={([v]) => setPlan({ monthlyExpenses: v })}
            min={1000}
            max={15000}
            step={100}
            format={formatCurrency}
          />
        </Section>

        <SidebarSeparator />

        <Section title="Demographics" icon={<Users />}>
          <SliderControl
            label="Current Age"
            inputId="current-age"
            value={plan.currentAge}
            onValueChange={([v]) => setPlan({ currentAge: v })}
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
            onValueChange={([v]) => setPlan({ investmentGrowthRate: v })}
            min={0}
            max={15}
            step={0.1}
            format={(v) => `${v.toFixed(1)}%`}
          />
          <SliderControl
            label="Inflation Rate"
            inputId="inflation-rate"
            value={plan.inflationRate}
            onValueChange={([v]) => setPlan({ inflationRate: v })}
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
