
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUser, useFirestore, useCollection, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { AssetSnapshot } from '@/lib/types';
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
import { Skeleton } from '@/components/ui/skeleton';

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

export default function AssetsTrackerPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const snapshotsRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, `users/${user.uid}/assetSnapshots`);
  }, [firestore, user]);

  const { data: snapshots, isLoading } = useCollection<AssetSnapshot>(snapshotsRef);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SnapshotFormData>({
    resolver: zodResolver(snapshotSchema),
    defaultValues: {
      date: new Date(),
      assets: [{ name: 'Checking', amount: 0 }],
      debts: [{ name: 'Credit Card', amount: 0 }],
    },
  });

  const { fields: assetFields, append: appendAsset, remove: removeAsset } = useFieldArray({ control, name: 'assets' });
  const { fields: debtFields, append: appendDebt, remove: removeDebt } = useFieldArray({ control, name: 'debts' });

  const onSubmit = (data: SnapshotFormData) => {
    if (!snapshotsRef || !user) return;

    const netWorth = data.assets.reduce((sum, a) => sum + a.amount, 0) - data.debts.reduce((sum, d) => sum + d.amount, 0);

    const newSnapshot: Omit<AssetSnapshot, 'id'> = {
      userId: user.uid,
      date: data.date.toISOString(),
      assets: data.assets,
      debts: data.debts,
      netWorth,
    };

    addDocumentNonBlocking(snapshotsRef, newSnapshot);
    toast({
        title: "Snapshot Saved",
        description: `Your net worth of ${formatCurrency(netWorth)} for ${format(data.date, 'PPP')} has been saved.`,
    });
    reset({
      date: new Date(),
      assets: [{ name: 'Checking', amount: 0 }],
      debts: [{ name: 'Credit Card', amount: 0 }],
    });
  };

  if (!isMounted) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <Header />
        <main className="p-4 md:p-6 lg:p-8 space-y-6 flex-grow">
          <Skeleton className="h-[400px] w-full" />
          <Skeleton className="h-[200px] w-full" />
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="p-4 md:p-6 lg:p-8 space-y-6 flex-grow">
        <Card>
          <CardHeader>
            <CardTitle>Add New Asset Snapshot</CardTitle>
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
                  {assetFields.map((field, index) => (
                    <div key={field.id} className="flex items-center gap-2">
                      <Controller
                        name={`assets.${index}.name`}
                        control={control}
                        render={({ field }) => <Input {...field} placeholder="Asset Name" />}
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
                      <Button type="button" variant="ghost" size="icon" onClick={() => removeAsset(index)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" onClick={() => appendAsset({ name: '', amount: 0 })}><PlusCircle className="mr-2 h-4 w-4" />Add Asset</Button>
                  {errors.assets && <p className="text-xs text-destructive">{errors.assets.message || errors.assets.root?.message}</p>}
                </div>
                
                <div className="space-y-4 rounded-lg border p-4">
                   <div className="flex items-center gap-2">
                    <CreditCard/> <h4 className="font-semibold">Debts</h4>
                  </div>
                  <Separator />
                  {debtFields.map((field, index) => (
                    <div key={field.id} className="flex items-center gap-2">
                      <Controller
                        name={`debts.${index}.name`}
                        control={control}
                        render={({ field }) => <Input {...field} placeholder="Debt Name" />}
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
                      <Button type="button" variant="ghost" size="icon" onClick={() => removeDebt(index)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" onClick={() => appendDebt({ name: '', amount: 0 })}><PlusCircle className="mr-2 h-4 w-4" />Add Debt</Button>
                </div>
              </div>

              <Button type="submit">Add Snapshot</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Asset Snapshot History</CardTitle>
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
                ) : snapshots && snapshots.length > 0 ? (
                  snapshots.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((snapshot) => (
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
    </div>
  );
}
