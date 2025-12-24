"use client";

import type { Transaction } from "@/lib/types";
import { useCollection, useFirestore, useUser, addDocumentNonBlocking } from "@/firebase";
import { collection } from "firebase/firestore";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import SpendingChart from "./spending-chart";
import { formatCurrency } from "@/lib/fi-calculations";
import { Button } from "../ui/button";
import { PlusCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { AddTransactionDialog } from "./add-transaction-dialog";

const categoryColors: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
  "Housing": "default",
  "Food": "secondary",
  "Transportation": "outline",
  "Entertainment": "destructive",
  "Utilities": "default",
  "Shopping": "secondary",
};


export default function BudgetTracker() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const transactionsQuery = useMemo(() => {
    if (!user) return null;
    return collection(firestore, `users/${user.uid}/transactions`);
  }, [firestore, user]);

  const { data: transactions, isLoading } = useCollection<Transaction>(transactionsQuery);

  const handleAddTransaction = async (transaction: Omit<Transaction, 'id' | 'userId'>) => {
    if (!transactionsQuery) return;
    const newTransaction: Omit<Transaction, 'id'> = {
        ...transaction,
        userId: user!.uid,
    }
    await addDocumentNonBlocking(transactionsQuery, newTransaction);
    setIsAddDialogOpen(false);
  }

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>
                A list of your recent spending activities.
              </CardDescription>
            </div>
            <Button size="sm" onClick={() => setIsAddDialogOpen(true)}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add
            </Button>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[350px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Description</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading && (
                    <TableRow>
                        <TableCell colSpan={3} className="text-center">Loading transactions...</TableCell>
                    </TableRow>
                  )}
                  {!isLoading && transactions && transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>
                        <div className="font-medium">{transaction.description}</div>
                        <div className="text-sm text-muted-foreground">{new Date(transaction.date).toLocaleDateString()}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={categoryColors[transaction.category] || "default"}>{transaction.category}</Badge>
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(transaction.amount)}</TableCell>
                    </TableRow>
                  ))}
                   {!isLoading && (!transactions || transactions.length === 0) && (
                    <TableRow>
                        <TableCell colSpan={3} className="text-center">No transactions yet. Add one to get started!</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>
        <div className="lg:col-span-2">
          <SpendingChart transactions={transactions || []} />
        </div>
      </div>
      <AddTransactionDialog 
        isOpen={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAddTransaction={handleAddTransaction}
      />
    </>
  );
}
