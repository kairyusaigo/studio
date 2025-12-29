'use client';

import React, { useState, useEffect } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, orderBy, doc, addDoc } from 'firebase/firestore';
import type { AssetSnapshot, FinancialPlan, Asset } from '@/lib/types';
import Header from '@/components/dashboard/header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { format, parse } from 'date-fns';
import { formatCurrency } from '@/lib/fi-calculations';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { CircleDollarSign, Loader2, Calendar as CalendarIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';

type TableData = {
  assetName: string;
  [date: string]: string | number;
};

function BalanceTrackingPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [date, setDate] = useState<Date>(new Date());
  const [assetAmounts, setAssetAmounts] = useState<Record<string, number>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [inputValue, setInputValue] = useState<string>('');


  const planRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, `users/${user.uid}/financialPlans/main`);
  }, [firestore, user]);

  const { data: planData, isLoading: isPlanLoading } = useDoc<FinancialPlan>(planRef);

  useEffect(() => {
    if (planData?.assets) {
      const initialAmounts: Record<string, number> = {};
      planData.assets.forEach(asset => {
        initialAmounts[asset.name] = asset.amount;
      });
      setAssetAmounts(initialAmounts);
    }
  }, [planData]);

  useEffect(() => {
    setInputValue(date ? format(date, 'PPP') : '');
  }, [date]);

  const handleAmountChange = (name: string, value: string) => {
    setAssetAmounts(prev => ({ ...prev, [name]: Number(value) || 0 }));
  };

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      setDate(selectedDate);
    }
    setIsPopoverOpen(false);
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleInputBlur = () => {
    const parsedDate = parse(inputValue, 'PPP', new Date());
    if (!isNaN(parsedDate.getTime())) {
      setDate(parsedDate);
    } else {
      // Revert to last valid date if input is invalid
      setInputValue(date ? format(date, 'PPP') : '');
    }
  };
  
  const handlePopoverOpenChange = (open: boolean) => {
    if (!open) {
      // When popover closes, validate the input
      handleInputBlur();
    }
    setIsPopoverOpen(open);
  }


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !planData || !date) return;
    
    setIsSaving(true);

    const assets: Asset[] = Object.entries(assetAmounts).map(([name, amount]) => ({ name, amount }));
    const netWorth = assets.reduce((sum, asset) => sum + asset.amount, 0) - (planData.debts || []).reduce((sum, debt) => sum + debt.amount, 0);

    const newSnapshot: Omit<AssetSnapshot, 'id'> = {
      userId: user.uid,
      date: date.toISOString(),
      assets,
      debts: planData.debts,
      netWorth,
    };

    const snapshotsCollectionRef = collection(firestore, `users/${user.uid}/assetSnapshots`);
    
    addDoc(snapshotsCollectionRef, newSnapshot)
      .then(() => {
        toast({
            title: 'Success!',
            description: 'Your asset snapshot has been saved.',
        });
      })
      .catch((err) => {
        console.error(err);
        const contextualError = new FirestorePermissionError({
          path: `users/${user.uid}/assetSnapshots`,
          operation: 'create',
          requestResourceData: newSnapshot,
        });
        errorEmitter.emit('permission-error', contextualError);
         toast({
          title: 'Error',
          description: 'Could not save snapshot.',
          variant: 'destructive',
        });
    }).finally(() => {
        setIsSaving(false);
    });
  };

  const snapshotsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(firestore, `users/${user.uid}/assetSnapshots`), orderBy('date', 'desc'));
  }, [firestore, user]);

  const { data: snapshots, isLoading: areSnapshotsLoading } = useCollection<AssetSnapshot>(snapshotsQuery);

  const { tableData, totals, changes, dates } = React.useMemo(() => {
    if (!snapshots || snapshots.length === 0) {
      return { tableData: [], totals: [], changes: [], dates: [] };
    }

    const sortedSnapshots = [...snapshots].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const dates = sortedSnapshots.map(s => format(new Date(s.date), 'MM/dd/yyyy'));
    const allAssetNames = Array.from(new Set(sortedSnapshots.flatMap(s => s.assets.map(a => a.name))));

    const data: TableData[] = allAssetNames.map(name => {
      const row: TableData = { assetName: name };
      sortedSnapshots.forEach(snapshot => {
        const dateStr = format(new Date(snapshot.date), 'MM/dd/yyyy');
        const asset = snapshot.assets.find(a => a.name === name);
        row[dateStr] = asset ? asset.amount : 0;
      });
      return row;
    });

    const totals = dates.map(date => 
        sortedSnapshots.find(s => format(new Date(s.date), 'MM/dd/yyyy') === date)?.netWorth ?? 0
    );
    
    const changes = totals.map((total, i) => i > 0 ? total - totals[i-1] : 0);

    return { tableData: data, totals, changes, dates };
  }, [snapshots]);

  const renderChange = (change: number) => {
    const isPositive = change > 0;
    const isNegative = change < 0;
    return (
        <span className={cn({ 'text-green-500': isPositive, 'text-red-500': isNegative })}>
            {isPositive ? '+' : ''}{formatCurrency(change, 0)}
        </span>
    );
  };
  
  const isLoading = areSnapshotsLoading || isPlanLoading;

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="p-4 md:p-6 lg:p-8 space-y-6 flex-grow">
        <Card>
          <CardHeader>
            <CardTitle>Add New Snapshot</CardTitle>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6">
                <div className="max-w-xs space-y-2">
                  <Label htmlFor="date">Snapshot Date</Label>
                   <Popover open={isPopoverOpen} onOpenChange={handlePopoverOpenChange}>
                    <PopoverTrigger asChild>
                      <div className="relative">
                        <Input
                          id="date"
                          value={inputValue}
                          onChange={handleInputChange}
                          onFocus={() => setIsPopoverOpen(true)}
                          placeholder="Select a date"
                          className="pl-10"
                        />
                        <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      </div>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        selectedDate={date}
                        onDateSelect={handleDateSelect}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              

              {isPlanLoading ? (
                <Skeleton className="h-40 w-full" />
              ) : (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Asset</TableHead>
                            <TableHead className="text-right">Current Amount</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {planData?.assets.map((asset) => (
                            <TableRow key={asset.name}>
                                <TableCell className="font-medium">{asset.name}</TableCell>
                                <TableCell className="text-right">
                                    <div className="relative inline-flex items-center">
                                        <CircleDollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id={asset.name}
                                            type="number"
                                            value={assetAmounts[asset.name] ?? ''}
                                            onChange={(e) => handleAmountChange(asset.name, e.target.value)}
                                            placeholder="Amount"
                                            className="pl-8 max-w-xs"
                                        />
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
              )}
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Snapshot
              </Button>
            </CardFooter>
          </form>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Balance History</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
                 <div className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                 </div>
            ) : tableData.length > 0 ? (
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Asset</TableHead>
                    {dates.map(date => (
                        <TableHead key={date} className="text-right">{date}</TableHead>
                    ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {tableData.map(row => (
                    <TableRow key={row.assetName}>
                        <TableCell className="font-medium">{row.assetName}</TableCell>
                        {dates.map(date => (
                        <TableCell key={date} className="text-right">
                            {formatCurrency(row[date] as number, 0)}
                        </TableCell>
                        ))}
                    </TableRow>
                    ))}
                    <TableRow className="font-bold border-t-2 border-primary">
                        <TableCell>Total</TableCell>
                        {totals.map((total, i) => (
                             <TableCell key={dates[i]} className="text-right">{formatCurrency(total, 0)}</TableCell>
                        ))}
                    </TableRow>
                     <TableRow>
                        <TableCell>Change</TableCell>
                        {changes.map((change, i) => (
                             <TableCell key={dates[i]} className="text-right">
                                {i > 0 ? renderChange(change) : '-'}
                             </TableCell>
                        ))}
                    </TableRow>
                </TableBody>
                </Table>
            ) : (
                <div className="text-center text-muted-foreground py-8">
                    No balance snapshots found. Add one above to get started.
                </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default BalanceTrackingPage;
