import '@testing-library/jest-dom'

// Mock the useToast hook
jest.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

// Mock Firebase services
jest.mock('@/firebase', () => ({
  ...jest.requireActual('@/firebase'), // import and retain default exports
  useUser: () => ({ user: { uid: 'test-user' } }),
  useFirestore: () => ({}),
  useDoc: () => ({ data: { assets: [] }, isLoading: false }),
  setDocumentNonBlocking: jest.fn(),
  useMemoFirebase: (cb) => cb(),
}));

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));
