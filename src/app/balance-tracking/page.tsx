
'use client';

import React, { useEffect, useState } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, addDoc, doc } from 'firebase/firestore';
import type { AssetSnapshot, FinancialPlan } from '@/lib/types';
import Header from '@/components/dashboard/header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar as CalendarIcon, CircleDollarSign, PlusCircle, Trash2, Briefcase, CreditCard } from 'lucide-react';
import { format } from 'date-fns';
import { formatCurrency } from '@/lib/fi-calculations';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


const assetSchema = z.object({
  name: z.string().min(1, 'Asset name is required'),
  amount: z.coerce.number().min(0, 'Amount cannot be negative'),
});

const debtSchema = z.object({
    name: z.string().min(1, 'Debt name is required'),
    amount: z.coerce.number().min(0, 'Amount cannot be negative'),
});

const snapshotSchema = z.object({
  date: z.date({ required_error: 'Date is required' }),
  assets: z.array(assetSchema).min(1, 'At least one asset is required'),
  debts: z.array(debtSchema),
});

type SnapshotFormData = z.infer<typeof snapshotSchema>;

function AssetsTrackerPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const planRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, `users/${user.uid}/financialPlans/main`);
  }, [firestore, user]);

  const { data: planData } = useDoc<FinancialPlan>(planRef);

  const snapshotsRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, `users/${user.uid}/assetSnapshots`);
  }, [firestore, user]);

  const { data: snapshots, isLoading } = useCollection<AssetSnapshot>(snapshotsRef);
  
  const sortedSnapshots = React.useMemo(() => {
    if (!snapshots) return [];
    return [...snapshots].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [snapshots]);


  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SnapshotFormData>({
    resolver: zodResolver(snapshotSchema),
    defaultValues: {
      date: new Date(),
      assets: [],
      debts: [],
    },
  });
  
  const { fields: assetFields, append: appendAsset, remove: removeAsset, replace: replaceAssets } = useFieldArray({ control, name: 'assets' });
  const { fields: debtFields, append: appendDebt, remove: removeDebt, replace: replaceDebts } = useFieldArray({ control, name: 'debts' });
  
  useEffect(() => {
    if (planData) {
        replaceAssets(planData.assets.map(asset => ({ name: asset.name, amount: 0 })));
        replaceDebts(planData.debts.map(debt => ({ name: debt.name, amount: 0 })));
    }
  }, [planData, replaceAssets, replaceDebts]);


  const onSubmit = (data: SnapshotFormData) => {
    if (!snapshotsRef || !user) return;

    const totalAssets = data.assets.reduce((sum, a) => sum + a.amount, 0);
    const totalDebts = data.debts.reduce((sum, d) => sum + d.amount, 0);
    const netWorth = totalAssets - totalDebts;

    const newSnapshot: Omit<AssetSnapshot, 'id'> = {
      userId: user.uid,
      date: data.date.toISOString(),
      assets: data.assets,
      debts: data.debts,
      netWorth,
    };
    
    addDoc(snapshotsRef, newSnapshot)
      .then(() => {
        toast({
            title: "Snapshot Saved",
            description: `Your net worth of ${formatCurrency(netWorth)} for ${format(data.date, 'PPP')} has been saved.`,
        });
        if (planData) {
             reset({
                date: new Date(),
                assets: planData.assets.map(asset => ({ name: asset.name, amount: 0 })),
                debts: planData.debts.map(debt => ({ name: debt.name, amount: 0 })),
            });
        }
      })
      .catch(error => {
        errorEmitter.emit(
          'permission-error',
          new FirestorePermissionError({
            path: snapshotsRef.path,
            operation: 'create',
            requestResourceData: newSnapshot,
          })
        );
      });
  };

  return (
      <main className="p-4 md:p-6 lg:p-8 space-y-6 flex-grow">
        <Card>
          <CardHeader>
            <CardTitle>Add New Net Worth Snapshot</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <Controller
                  control={control}
                  name="date"
                  render={({ field }) => (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-[280px] justify-start text-left font-normal">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                      </PopoverContent>
                    </Popover>
                  )}
                />
                {errors.date && <p className="text-xs text-destructive mt-1">{errors.date.message}</p>}
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4 rounded-lg border p-4">
                  <div className="flex items-center gap-2">
                    <Briefcase/> <h4 className="font-semibold">Assets</h4>
                  </div>
                  <Separator />
                   {assetFields.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Your assets from your Financial Plan will appear here.</p>
                  ) : assetFields.map((field, index) => (
                    <div key={field.id} className="flex items-center gap-2">
                      <Controller
                        name={`assets.${index}.name`}
                        control={control}
                        render={({ field }) => <Input {...field} placeholder="Asset Name" readOnly className="bg-muted" />}
                      />
                      <Controller
                        name={`assets.${index}.amount`}
                        control={control}
                        render={({ field }) => (
                            <div className="relative">
                                <CircleDollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input {...field} type="number" step="0.01" placeholder="Amount" className="pl-8 w-36" />
                            </div>
                        )}
                      />
                    </div>
                  ))}
                  {errors.assets && <p className="text-xs text-destructive">{errors.assets.message || errors.assets.root?.message}</p>}
                </div>
                
                <div className="space-y-4 rounded-lg border p-4">
                   <div className="flex items-center gap-2">
                    <CreditCard/> <h4 className="font-semibold">Debts</h4>
                  </div>
                  <Separator />
                   {debtFields.length === 0 ? (
                     <p className="text-sm text-muted-foreground">Your debts from your Financial Plan will appear here.</p>
                  ) : debtFields.map((field, index) => (
                    <div key={field.id} className="flex items-center gap-2">
                      <Controller
                        name={`debts.${index}.name`}
                        control={control}
                        render={({ field }) => <Input {...field} placeholder="Debt Name" readOnly className="bg-muted"/>}
                      />
                      <Controller
                        name={`debts.${index}.amount`}
                        control={control}
                        render={({ field }) => (
                             <div className="relative">
                                <CircleDollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input {...field} type="number" step="0.01" placeholder="Amount" className="pl-8 w-36" />
                            </div>
                        )}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <Button type="submit">Add Snapshot</Button>
            </form>
          </CardContent>
        </Card>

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

    