
'use client';

import React, { useEffect, useState } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { AssetSnapshot } from '@/lib/types';
import Header from '@/components/dashboard/header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import { formatCurrency } from '@/lib/fi-calculations';

function AssetsTrackerPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const snapshotsRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, `users/${user.uid}/assetSnapshots`);
  }, [firestore, user]);

  const { data: snapshots, isLoading } = useCollection<AssetSnapshot>(snapshotsRef);
  
  const sortedSnapshots = React.useMemo(() => {
    if (!snapshots) return [];
    // Sort by date descending (newest first)
    return [...snapshots].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [snapshots]);

  return (
      <main className="p-4 md:p-6 lg:p-8 space-y-6 flex-grow">
        <Card>
          <CardHeader>
            <CardTitle>Net Worth Snapshot History</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Net Worth</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={2} className="text-center">Loading...</TableCell></TableRow>
                ) : sortedSnapshots && sortedSnapshots.length > 0 ? (
                  sortedSnapshots.map((snapshot) => (
                    <TableRow key={snapshot.id}>
                      <TableCell>{format(new Date(snapshot.date), 'PPP')}</TableCell>
                      <TableCell className="text-right">{formatCurrency(snapshot.netWorth)}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={2} className="text-center">No snapshots yet.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
  );
}


export default function BalanceTrackingPage() {
    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) {
        return null;
    }
    
    return (
     <div className="flex flex-col min-h-screen bg-background">
        <Header />
        <AssetsTrackerPage />
    </div>
    )
}
