'use client';

import React, { useState, useEffect } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc, addDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import type { AssetSnapshot, FinancialPlan, Asset } from '@/lib/types';
import Header from '@/components/dashboard/header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { format, toDate, parse } from 'date-fns';
import { formatCurrency } from '@/lib/fi-calculations';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarIcon, CircleDollarSign, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';


type TableData = {
  assetName: string;
  [date: string]: string | number;
};

function BalanceTrackingPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [date, setDate] = useState<Date | undefined>(new Date());
  const [assetAmounts, setAssetAmounts] = useState<Record<string, number>>({});
  const [isSaving, setIsSaving] = useState(false);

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

  const handleAmountChange = (name: string, value: string) => {
    setAssetAmounts(prev => ({ ...prev, [name]: Number(value) || 0 }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !date || !planData) return;

    setIsSaving(true);

    const assets: Asset[] = Object.entries(assetAmounts).map(([name, amount]) => ({ name, amount }));
    const netWorth = assets.reduce((sum, asset) => sum + asset.amount, 0);

    const newSnapshot: Omit<AssetSnapshot, 'id'> = {
      userId: user.uid,
      date: date.toISOString(),
      assets,
      debts: planData.debts, // still good to snapshot debts
      netWorth,
    };

    const snapshotsCollectionRef = collection(firestore, `users/${user.uid}/assetSnapshots`);
    addDocumentNonBlocking(snapshotsCollectionRef, newSnapshot)
      .then(() => {
        toast({
          title: 'Success!',
          description: 'Your asset snapshot has been saved.',
        });
        setDate(new Date()); // Reset date
      })
      .catch((err) => {
        console.error(err);
         toast({
          title: 'Error',
          description: 'Could not save snapshot.',
          variant: 'destructive',
        });
      })
      .finally(() => {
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
  
  const handleDateInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateValue = e.target.value;
    const parsedDate = parse(dateValue, 'PPP', new Date());
    if (!isNaN(parsedDate.getTime())) {
      setDate(parsedDate);
    }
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
              <div className="space-y-2">
                <Label>Snapshot Date</Label>
                 <Popover>
                  <PopoverTrigger asChild>
                    <div className="relative w-[280px]">
                      <Input
                        type="text"
                        value={date ? format(date, "PPP") : ''}
                        onChange={handleDateInputChange}
                        placeholder="Pick a date"
                        className="pl-10"
                      />
                      <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    </div>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={(newDate) => {
                        if (newDate) setDate(newDate);
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {isPlanLoading ? (
                <Skeleton className="h-20 w-full" />
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {planData?.assets.map((asset) => (
                    <div key={asset.name} className="space-y-2">
                      <Label htmlFor={asset.name}>{asset.name}</Label>
                       <div className="relative">
                        <CircleDollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id={asset.name}
                          type="number"
                          value={assetAmounts[asset.name] ?? ''}
                          onChange={(e) => handleAmountChange(asset.name, e.target.value)}
                          placeholder="Amount"
                          className="pl-8"
                        />
                      </div>
                    </div>
                  ))}
                </div>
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
