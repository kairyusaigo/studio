
'use client';

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AssetsPage from '../page';
import { useToast } from '@/hooks/use-toast';
import { setDocumentNonBlocking } from '@/firebase';

// Since we are mocking useToast and setDocumentNonBlocking, we need to provide a mock implementation for the test file.
const { toast } = useToast();
const mockedSetDocumentNonBlocking = setDocumentNonBlocking as jest.Mock;

describe('AssetsPage', () => {
  it('renders the form and asset list', () => {
    render(<AssetsPage />);
    expect(screen.getByLabelText(/asset name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/amount/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/type/i)).toBeInTheDocument();
    expect(screen.getByText(/add asset/i)).toBeInTheDocument();
    expect(screen.getByText(/manage your assets/i)).toBeInTheDocument();
  });

  it('shows a validation error if name is missing', async () => {
    render(<AssetsPage />);
    
    fireEvent.click(screen.getByRole('button', { name: /add asset/i }));

    await waitFor(() => {
      expect(toast).toHaveBeenCalledWith({
        title: 'Invalid Asset',
        description: 'Please provide a valid name and a positive amount.',
        variant: 'destructive',
      });
    });
  });

  it('shows a validation error if amount is missing or zero', async () => {
    render(<AssetsPage />);

    fireEvent.change(screen.getByLabelText(/asset name/i), { target: { value: 'Test Asset' } });
    // Amount is still empty
    fireEvent.click(screen.getByRole('button', { name: /add asset/i }));

    await waitFor(() => {
      expect(toast).toHaveBeenCalledWith({
        title: 'Invalid Asset',
        description: 'Please provide a valid name and a positive amount.',
        variant: 'destructive',
      });
    });
  });

  it('successfully adds a new asset with valid data', async () => {
    render(<AssetsPage />);

    fireEvent.change(screen.getByLabelText(/asset name/i), { target: { value: 'Vanguard S&P 500' } });
    fireEvent.change(screen.getByLabelText(/amount/i), { target: { value: '10000' } });
    // Type and expected return have default values

    fireEvent.click(screen.getByRole('button', { name: /add asset/i }));

    await waitFor(() => {
        expect(mockedSetDocumentNonBlocking).toHaveBeenCalled();
        expect(toast).toHaveBeenCalledWith({
            title: 'Asset Added',
            description: 'Vanguard S&P 500 has been added to your portfolio.',
        });
    });

    // Check if the form is cleared
    expect(screen.getByLabelText(/asset name/i)).toHaveValue('');
    expect(screen.getByLabelText(/amount/i)).toHaveValue('');
  });
});
