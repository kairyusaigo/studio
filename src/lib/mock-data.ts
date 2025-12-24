import type { Transaction } from './types';

// This data is no longer used but is kept for reference.
export const MOCK_TRANSACTIONS: Omit<Transaction, 'userId'>[] = [
  { id: '1', date: '2024-07-20', description: 'Monthly Rent', category: 'Housing', amount: 1800.00 },
  { id: '2', date: '2024-07-19', description: 'Grocery Shopping', category: 'Food', amount: 154.32 },
  { id: '3', date: '2024-07-18', description: 'Gasoline', category: 'Transportation', amount: 45.50 },
  { id: '4', date: '2024-07-17', description: 'Movie Tickets', category: 'Entertainment', amount: 32.00 },
  { id: '5', date: '2024-07-16', description: 'Electricity Bill', category: 'Utilities', amount: 88.76 },
  { id: '6', date: '2024-07-15', description: 'Dinner Out', category: 'Food', amount: 75.18 },
  { id: '7', date: '2024-07-14', description: 'New T-shirt', category: 'Shopping', amount: 25.00 },
  { id: '8', date: '2024-07-13', description: 'Public Transport', category: 'Transportation', amount: 22.50 },
  { id: '9', date: '2024-07-12', description: 'Internet Bill', category: 'Utilities', amount: 65.00 },
  { id: '10', date: '2024-07-11', description: 'Coffee with friend', category: 'Food', amount: 12.40 },
  { id: '11', date: '2024-07-10', description: 'Concert', category: 'Entertainment', amount: 120.00 },
  { id: '12', date: '2024-07-09', description: 'Weekly Groceries', category: 'Food', amount: 95.60 },
];
