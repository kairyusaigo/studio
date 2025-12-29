'use client';

import React from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { AssetSnapshot } from '@/lib/types';
import Header from '@/components/dashboard/header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import { formatCurrency } from '@/lib/fi-calculations';
import { Skeleton } from '@/components/ui/skeleton';

type TableData = {
  assetName: string;
  [date: string]: string | number;
};

function BalanceTrackingPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const snapshotsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(firestore, `users/${user.uid}/assetSnapshots`), orderBy('date', 'asc'));
  }, [firestore, user]);

  const { data: snapshots, isLoading } = useCollection<AssetSnapshot>(snapshotsQuery);

  const { tableData, totals, changes, dates } = React.useMemo(() => {
    if (!snapshots || snapshots.length === 0) {
      return { tableData: [], totals: [], changes: [], dates: [] };
    }

    const dates = snapshots.map(s => format(new Date(s.date), 'MM/dd/yyyy'));
    const allAssetNames = Array.from(new Set(snapshots.flatMap(s => s.assets.map(a => a.name))));

    const data: TableData[] = allAssetNames.map(name => {
      const row: TableData = { assetName: name };
      snapshots.forEach(snapshot => {
        const dateStr = format(new Date(snapshot.date), 'MM/dd/yyyy');
        const asset = snapshot.assets.find(a => a.name === name);
        row[dateStr] = asset ? asset.amount : 0;
      });
      return row;
    });

    const totals = dates.map(date => 
        snapshots.find(s => format(new Date(s.date), 'MM/dd/yyyy') === date)?.netWorth ?? 0
    );
    
    const changes = totals.map((total, i) => i > 0 ? total - totals[i-1] : 0);

    return { tableData: data, totals, changes, dates };
  }, [snapshots]);

  const renderChange = (change: number) => {
    const isPositive = change > 0;
    const isNegative = change < 0;
    return (
        <span className={cn({ 'text-green-500': isPositive, 'text-red-500': isNegative })}>
            {formatCurrency(change, 0)}
        </span>
    );
  };


  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="p-4 md:p-6 lg:p-8 space-y-6 flex-grow">
        <Card>
          <CardHeader>
            <CardTitle>Balance Tracking</CardTitle>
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
                    No balance snapshots found. Add assets to your financial plan and save a snapshot to get started.
                </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}


export default BalanceTrackingPage;
