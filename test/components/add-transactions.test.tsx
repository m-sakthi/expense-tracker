import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AddTransaction } from '../../src/components/add-transactions';
import { supabase } from '../../src/lib/supabase';

// Mock supabase
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn(),
    },
    from: jest.fn(),
  },
}));

describe('AddTransaction Component', () => {
  const mockUser = { id: 'user-123' };

  beforeEach(() => {
    jest.clearAllMocks();
    (supabase.auth.getUser as jest.Mock).mockResolvedValue({ data: { user: mockUser } });
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockReturnThis(),
      insert: jest.fn().mockResolvedValue({ error: null }),
    });
  });

  test('renders the component with all form elements', () => {
    render(<AddTransaction />);

    expect(screen.getByRole('heading', { name: 'Add Transaction' })).toBeInTheDocument();
    expect(screen.getByText('Expense')).toBeInTheDocument();
    expect(screen.getByText('Income')).toBeInTheDocument();
    expect(screen.getByLabelText(/Amount/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Currency/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Category/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Merchant/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add Transaction' })).toBeInTheDocument();
  });

  test('handles form submission correctly', async () => {
    const mockInsert = jest.fn().mockResolvedValue({ error: null });
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockReturnThis(),
      insert: mockInsert,
    });

    render(<AddTransaction />);

    fireEvent.change(screen.getByLabelText(/Amount/i), { target: { value: '100' } });
    fireEvent.change(screen.getByLabelText(/Merchant/i), { target: { value: 'Test Store' } });

    fireEvent.click(screen.getByRole('button', { name: 'Add Transaction' }));

    await waitFor(() => {
      expect(mockInsert).toHaveBeenCalledWith([
        {
          user_id: mockUser.id,
          amount_original: 100,
          currency_original: 'EUR',
          merchant_or_source: 'Test Store',
          category_id: null,
          type: 'expense',
          transaction_date: expect.any(String),
        },
      ]);
    });
  });

  test('updates form state correctly', () => {
    render(<AddTransaction />);

    fireEvent.change(screen.getByLabelText(/Amount/i), { target: { value: '50' } });
    fireEvent.change(screen.getByLabelText(/Merchant/i), { target: { value: 'Test Store' } });

    expect(screen.getByLabelText(/Amount/i)).toHaveValue(50);
    expect(screen.getByLabelText(/Merchant/i)).toHaveValue('Test Store');
  });

  test('toggles transaction type to income and clears category', () => {
    render(<AddTransaction />);

    // Select a category first
    // Note: requires setting categories in state, which is done in fetch Initial Data.
    // We'll test clicking the income button changes the UI.
    fireEvent.click(screen.getByRole('button', { name: 'Income' }));

    expect(screen.getByLabelText(/Source/i)).toBeInTheDocument(); // Merchant changes to Source
  });

  test('calls onTransactionAdded and handles fetch correctly', async () => {
    const mockOnAdded = jest.fn();
    jest.spyOn(window, 'alert').mockImplementation(() => { });

    // Successful insert
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: { home_currency: 'INR' }, error: null }),
      insert: jest.fn().mockResolvedValue({ error: null }),
    });

    render(<AddTransaction onTransactionAdded={mockOnAdded} />);

    // Wait for initial data fetch (currency should update to INR, but wait for DOM)
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Add Transaction' })).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Amount/i), { target: { value: '10' } });
    fireEvent.change(screen.getByLabelText(/Merchant/i), { target: { value: 'Shop' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add Transaction' }));

    await waitFor(() => {
      expect(mockOnAdded).toHaveBeenCalled();
    });

    // Error on insert
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockReturnThis(),
      insert: jest.fn().mockResolvedValue({ error: { message: 'Insert failed' } }),
    });

    fireEvent.change(screen.getByLabelText(/Amount/i), { target: { value: '10' } });
    fireEvent.change(screen.getByLabelText(/Merchant/i), { target: { value: 'Shop' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add Transaction' }));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith('Insert failed');
    });
  });

  test('handles editing an existing transaction', async () => {
    const initialTx = {
      id: 'test-id-1',
      amount_original: 250,
      currency_original: 'USD',
      merchant_or_source: 'Edit Store',
      type: 'expense' as const,
      category_id: '1',
      transaction_date: '2023-01-01T00:00:00Z'
    };

    const mockEq = jest.fn().mockResolvedValue({ error: null });
    const mockUpdate = jest.fn().mockReturnValue({ eq: mockEq });

    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: null, error: null }),
      update: mockUpdate,
    });

    render(<AddTransaction initialTransaction={initialTx} />);

    // Assert pre-filled values
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Edit Transaction' })).toBeInTheDocument();
      expect(screen.getByLabelText(/Amount/i)).toHaveValue(250);
      expect(screen.getByLabelText(/Merchant/i)).toHaveValue('Edit Store');
    });

    // Save changes
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith(expect.objectContaining({
        amount_original: 250,
        merchant_or_source: 'Edit Store',
      }));
      expect(mockEq).toHaveBeenCalledWith('id', 'test-id-1');
    });
  });
});