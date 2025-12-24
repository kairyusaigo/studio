"use client";

import type { Transaction } from "@/lib/types";
import { MOCK_TRANSACTIONS } from "@/lib/mock-data";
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

const categoryColors: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
  "Housing": "default",
  "Food": "secondary",
  "Transportation": "outline",
  "Entertainment": "destructive",
  "Utilities": "default",
  "Shopping": "secondary",
};


export default function BudgetTracker() {
  const transactions: Transaction[] = MOCK_TRANSACTIONS;

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>
            A list of your recent spending activities.
          </CardDescription>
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
                {transactions.map((transaction) => (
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
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
      <div className="lg:col-span-2">
        <SpendingChart transactions={transactions} />
      </div>
    </div>
  );
}
