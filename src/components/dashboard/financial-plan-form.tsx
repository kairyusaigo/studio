
"use client"

import type React from 'react'
import type { FinancialPlan, Asset, Debt } from '@/lib/types'
import {
  CircleDollarSign,
  Landmark,
  PiggyBank,
  Users,
  TrendingUp,
  Trash2,
  PlusCircle,
  CreditCard,
  Banknote,
  Briefcase,
  Home,
  Percent,
} from 'lucide-react'

import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Input } from '../ui/input'
import { formatCurrency, formatNumber } from '@/lib/fi-calculations'
import { Button } from '../ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion'
import { Separator } from '../ui/separator'

type FinancialPlanFormProps = {
  plan: FinancialPlan
  setPlan: (plan: Partial<FinancialPlan>) => void
}

function AccountList({
  title,
  accounts,
  onUpdate,
  onAdd,
  onRemove,
  icon,
}: {
  title: string
  accounts: (Asset | Debt)[]
  onUpdate: (index: number, updatedAccount: Asset | Debt) => void
  onAdd: () => void
  onRemove: (index: number) => void,
  icon: React.ReactNode
}) {
    const total = accounts.reduce((sum, acc) => sum + acc.amount, 0);

    return (
        <div className="space-y-4 rounded-lg border p-4">
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {icon}
                    <h4 className="font-semibold">{title}</h4>
                </div>
                <span className="text-lg font-bold text-primary">{formatCurrency(total, 0)}</span>
            </div>
            <Separator />
            <div className="space-y-2">
                {accounts.map((account, index) => (
                <div key={index} className="flex items-center gap-2">
                    <Input
                        type="text"
                        value={account.name}
                        onChange={(e) => onUpdate(index, { ...account, name: e.target.value })}
                        placeholder="Account Name"
                        className="h-9"
                    />
                    <div className="relative">
                        <CircleDollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="number"
                            value={account.amount.toString()}
                            onChange={(e) => onUpdate(index, { ...account, amount: Number(e.target.value) || 0 })}
                             className="h-9 pl-8 w-36"
                        />
                    </div>
                    <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0" onClick={() => onRemove(index)}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
                ))}
            </div>
             <Button variant="outline" size="sm" className="w-full" onClick={onAdd}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add {title.slice(0,-1)}
            </Button>
        </div>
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
  inputId,
  icon
}: {
  label: string
  value: number
  onValueChange: (value: number[]) => void
  min: number
  max: number
  step: number
  format: (value: number) => string
  inputId: string
  icon?: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <Label htmlFor={inputId} className="flex items-center gap-2 text-sm font-medium">
          {icon}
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

export default function FinancialPlanForm({ plan, setPlan }: FinancialPlanFormProps) {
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

  return (
    <Card>
        <CardHeader>
            <CardTitle>Financial Plan</CardTitle>
        </CardHeader>
        <CardContent>
             <Accordion type="multiple" defaultValue={['item-1', 'item-2', 'item-3', 'item-4']} className="w-full">
                <AccordionItem value="item-1">
                    <AccordionTrigger className="text-lg font-semibold">Net Worth</AccordionTrigger>
                    <AccordionContent className="pt-4 grid md:grid-cols-2 gap-6">
                        <AccountList
                            title="Assets"
                            accounts={plan.assets}
                            onUpdate={handleAssetUpdate}
                            onAdd={handleAddAsset}
                            onRemove={handleRemoveAsset}
                            icon={<Briefcase/>}
                        />
                        <AccountList
                            title="Debts & Mortgages"
                            accounts={plan.debts}
                            onUpdate={handleDebtUpdate}
                            onAdd={handleAddDebt}
                            onRemove={handleRemoveDebt}
                            icon={<CreditCard />}
                        />
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                    <AccordionTrigger className="text-lg font-semibold">Income & Expenses</AccordionTrigger>
                    <AccordionContent className="pt-4 grid md:grid-cols-2 gap-8">
                        <SliderControl
                            label="Monthly Take Home Income"
                            inputId="monthly-take-home-income"
                            icon={<Banknote />}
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
                            icon={<Home />}
                            value={plan.monthlyExpenses}
                            onValueChange={([v]) => setPlan({ monthlyExpenses: v })}
                            min={1000}
                            max={15000}
                            step={100}
                            format={formatCurrency}
                        />
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-3">
                    <AccordionTrigger className="text-lg font-semibold">Demographics</AccordionTrigger>
                    <AccordionContent className="pt-4">
                         <SliderControl
                            label="Current Age"
                            inputId="current-age"
                            icon={<Users />}
                            value={plan.currentAge}
                            onValueChange={([v]) => setPlan({ currentAge: v })}
                            min={18}
                            max={70}
                            step={1}
                            format={(v) => `${v} years`}
                        />
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-4">
                    <AccordionTrigger className="text-lg font-semibold">Market Assumptions</AccordionTrigger>
                    <AccordionContent className="pt-4 grid md:grid-cols-2 gap-8">
                        <SliderControl
                            label="Investment Growth"
                            inputId="investment-growth"
                            icon={<TrendingUp />}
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
                            icon={<Percent />}
                            value={plan.inflationRate}
                            onValueChange={([v]) => setPlan({ inflationRate: v })}
                            min={0}
                            max={10}
                            step={0.1}
                            format={(v) => `${v.toFixed(1)}%`}
                        />
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </CardContent>
    </Card>
  )
}
