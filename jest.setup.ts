
import '@testing-library/jest-dom'

// Mock the useToast hook
jest.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

const mockSetDocumentNonBlocking = jest.fn();

// Mock Firebase services
jest.mock('@/firebase', () => ({
  ...jest.requireActual('@/firebase'), // import and retain default exports
  useUser: () => ({ user: { uid: 'test-user' }, isUserLoading: false }),
  useFirestore: () => ({}),
  useDoc: jest.fn(() => ({ 
    data: { 
      assets: [
        { name: 'Initial Asset', amount: 100, type: 'Cash', expectedReturn: 1 }
      ],
      debts: [],
      monthlyTakeHomeIncome: 5000,
      monthlyExpenses: 3000,
      currentAge: 30,
      investmentGrowthRate: 7,
      inflationRate: 3,
    }, 
    isLoading: false 
  })),
  setDocumentNonBlocking: mockSetDocumentNonBlocking,
  useMemoFirebase: (cb: () => any) => cb(),
}));

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

// Add a global afterEach to clear mocks
afterEach(() => {
  mockSetDocumentNonBlocking.mockClear();
  (jest.requireMock('@/hooks/use-toast').useToast().toast).mockClear();
});
