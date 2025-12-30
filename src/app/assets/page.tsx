
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { FinancialPlan, Asset } from '@/lib/types';
import Header from '@/components/dashboard/header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { formatCurrency } from '@/lib/fi-calculations';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { CircleDollarSign, Loader2, Trash2, PlusCircle, Info, TrendingUp, CaseSensitive } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import StatCard from '@/components/dashboard/stat-card';
import { Wallet } from 'lucide-react';

const assetTypes = {
  Stock: { defaultReturn: 7, risk: 'High', description: 'Represents ownership in a publicly-traded company. High potential return but also high risk.' },
  Bond: { defaultReturn: 4, risk: 'Low', description: 'A loan made to a corporation or government. Lower return but generally safer than stocks.' },
  Property: { defaultReturn: 5, risk: 'Medium', description: 'Real estate investments. Can provide rental income and appreciation but is illiquid.' },
  Cash: { defaultReturn: 2, risk: 'Very Low', description: 'Includes savings accounts, and money market funds. Very low risk and highly liquid.' },
  Gold: { defaultReturn: 1, risk: 'Medium', description: 'A precious metal often used as a hedge against inflation. Price can be volatile.' },
  Insurance: { defaultReturn: 3, risk: 'Low', description: 'Certain life insurance policies can have a cash value component that grows over time.' },
  Other: { defaultReturn: 0, risk: 'Varies', description: 'Any other type of asset not listed.' },
};
type AssetType = keyof typeof assetTypes;

function AssetsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [plan, setPlan] = useState<FinancialPlan | null>(null);
  const [newAsset, setNewAsset] = useState<{ name: string; amount: number | ''; type: AssetType; expectedReturn: number }>({ name: '', amount: '', type: 'Stock', expectedReturn: assetTypes.Stock.defaultReturn });
  const [isSaving, setIsSaving] = useState(false);
  
  const planRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, `users/${user.uid}/financialPlans/main`);
  }, [firestore, user]);

  const { data: planData, isLoading: isPlanLoading } = useDoc<FinancialPlan>(planRef);

  useEffect(() => {
    if (planData) {
      setPlan(planData);
    }
  }, [planData]);

  const handleAssetTypeChange = (type: AssetType) => {
    setNewAsset(prev => ({ ...prev, type, expectedReturn: assetTypes[type].defaultReturn }));
  };

  const handleAddAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan || !newAsset.name || newAsset.amount === '' || Number(newAsset.amount) <= 0) {
        toast({
            title: 'Invalid Asset',
            description: 'Please provide a valid name and a positive amount.',
            variant: 'destructive',
        });
        return;
    }
    
    const assetToAdd: Asset = {
        name: newAsset.name,
        amount: Number(newAsset.amount),
        type: newAsset.type,
        expectedReturn: newAsset.expectedReturn
    };

    const updatedAssets = [...(plan.assets || []), assetToAdd];
    const updatedPlan = { ...plan, assets: updatedAssets };
    
    setIsSaving(true);
    setDocumentNonBlocking(planRef!, updatedPlan, { merge: true });
    
    // Optimistic update
    setPlan(updatedPlan);
    setNewAsset({ name: '', amount: '', type: 'Stock', expectedReturn: assetTypes.Stock.defaultReturn });
    setIsSaving(false);
    
    toast({
        title: 'Asset Added',
        description: `${newAsset.name} has been added to your portfolio.`,
    });
  };

  const handleRemoveAsset = (index: number) => {
    if (!plan) return;
    const assetToRemove = plan.assets[index];
    const updatedAssets = plan.assets.filter((_, i) => i !== index);
    const updatedPlan = { ...plan, assets: updatedAssets };

    setIsSaving(true);
    setDocumentNonBlocking(planRef!, updatedPlan, { merge: true });

    // Optimistic update
    setPlan(updatedPlan);
    setIsSaving(false);

    toast({
        title: 'Asset Removed',
        description: `${assetToRemove.name} has been removed.`,
    });
  };

  const totalAssets = useMemo(() => {
    if (!plan || !plan.assets) return 0;
    return plan.assets.reduce((sum, asset) => sum + asset.amount, 0);
  }, [plan]);

  const isLoading = isPlanLoading || !plan;

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="p-4 md:p-6 lg:p-8 space-y-6 flex-grow">
        <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Manage Your Assets</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {isLoading ? (
                        <Skeleton className="h-48 w-full" />
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead className="text-right">Amount</TableHead>
                                    <TableHead className="text-right">Return (p.a.)</TableHead>
                                    <TableHead className="w-[50px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {plan.assets.map((asset, index) => (
                                    <TableRow key={index}>
                                        <TableCell className="font-medium">{asset.name}</TableCell>
                                        <TableCell>{asset.type}</TableCell>
                                        <TableCell className="text-right">{formatCurrency(asset.amount, 0)}</TableCell>
                                        <TableCell className="text-right">{asset.expectedReturn}%</TableCell>
                                        <TableCell>
                                            <Button variant="ghost" size="icon" onClick={() => handleRemoveAsset(index)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                  </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Add New Asset</CardTitle>
                    </CardHeader>
                     <form onSubmit={handleAddAsset}>
                        <CardContent className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 items-end">
                            <div className="space-y-2">
                                <Label htmlFor="asset-name">Asset Name</Label>
                                <div className="relative">
                                    <CaseSensitive className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input id="asset-name" placeholder="e.g., Vanguard S&P 500" value={newAsset.name} onChange={(e) => setNewAsset(prev => ({ ...prev, name: e.target.value }))} className="pl-8"/>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="asset-amount">Amount</Label>
                                <div className="relative">
                                    <CircleDollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input id="asset-amount" type="number" placeholder="10000" value={newAsset.amount} onChange={(e) => setNewAsset(prev => ({ ...prev, amount: e.target.value === '' ? '' : Number(e.target.value) }))} className="pl-8"/>
                                </div>
                            </div>
                           
                            <div className="space-y-2">
                                <Label>Type</Label>
                                <div className="flex items-center gap-2">
                                <Select value={newAsset.type} onValueChange={(value: AssetType) => handleAssetTypeChange(value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.keys(assetTypes).map(key => (
                                            <SelectItem key={key} value={key}>{key}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                 <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button variant="ghost" size="icon" type="button" className="shrink-0">
                                                <Info className="h-4 w-4" />
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p className="font-bold">Risk: {assetTypes[newAsset.type].risk}</p>
                                            <p>{assetTypes[newAsset.type].description}</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                                </div>
                            </div>

                             <div className="space-y-2">
                                <Label htmlFor="asset-return">Expected Return (p.a.)</Label>
                                <div className="relative">
                                    <TrendingUp className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input id="asset-return" type="number" value={newAsset.expectedReturn} onChange={(e) => setNewAsset(prev => ({ ...prev, expectedReturn: Number(e.target.value) }))} className="pl-8"/>
                                </div>
                            </div>

                        </CardContent>
                        <CardFooter>
                            <Button type="submit" disabled={isSaving}>
                                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
                                Add Asset
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
            </div>
            <div className="space-y-6">
                <StatCard
                    title="Total Assets"
                    value={formatCurrency(totalAssets, 0)}
                    icon={<Wallet />}
                    description="The combined value of all your assets."
                />
            </div>
        </div>
      </main>
    </div>
  );
}

export default AssetsPage;
