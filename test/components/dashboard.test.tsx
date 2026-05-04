
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Dashboard } from '../../src/components/dashboard';
import { supabase } from '../../src/lib/supabase';
import { useThemeContext } from '../../src/ThemeContext';

// Mock dependencies
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn(),
    },
    from: jest.fn(),
  },
}));

jest.mock('../../src/ThemeContext', () => ({
  useThemeContext: jest.fn(),
}));

// Mock child components
jest.mock('../../src/components/add-transactions', () => ({
  AddTransaction: jest.fn(({ initialTransaction, onTransactionAdded }) => (
    <div>
      {initialTransaction ? 'EditTransaction Mock' : 'AddTransaction Mock'}
      <button onClick={onTransactionAdded}>Close</button>
    </div>
  )),
}));

jest.mock('../../src/components/create-category', () => ({
  CreateCategory: jest.fn(() => <div>CreateCategory Mock</div>),
}));

jest.mock('../../src/components/preferences', () => ({
  Preferences: jest.fn(() => <div>Preferences Mock</div>),
}));

jest.mock('../../src/components/logout', () => ({
  LogoutButton: jest.fn(() => <button>Logout Mock</button>),
}));

jest.mock('../../src/components/create-category', () => ({
  CreateCategory: jest.fn(({ onCategoryAdded }) => (
    <div>
      CreateCategory Mock
      <button onClick={onCategoryAdded}>Close Category</button>
    </div>
  )),
}));

jest.mock('../../src/components/preferences', () => ({
  Preferences: jest.fn(({ onPreferencesUpdated }) => (
    <div>
      Preferences Mock
      <button onClick={onPreferencesUpdated}>Close Preferences</button>
    </div>
  )),
}));

describe('Dashboard Component', () => {
  const mockUser = { id: 'user-123' };
  const mockTransactions = [
    { id: 'tx-1', amount_original: 100, currency_original: 'EUR', merchant_or_source: 'Test Store', type: 'expense', transaction_date: '2023-01-01T00:00:00Z' },
    { id: 'tx-2', amount_original: 200, currency_original: 'EUR', merchant_or_source: 'Salary', type: 'income', transaction_date: '2023-01-02T00:00:00Z' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    (supabase.auth.getUser as jest.Mock).mockResolvedValue({ data: { user: mockUser } });
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
    });
    (useThemeContext as jest.Mock).mockReturnValue({
      mode: 'light',
      toggleTheme: jest.fn(),
    });
  });

  test('renders the dashboard with all components', async () => {
    render(<Dashboard />);
    await waitFor(() => expect(screen.queryByRole('progressbar')).not.toBeInTheDocument());
    
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Total Balance')).toBeInTheDocument();
    expect(screen.getByText('Total Income')).toBeInTheDocument();
    expect(screen.getByText('Total Expenses')).toBeInTheDocument();
    expect(screen.getByText('Recent Transactions')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '+ Add Transaction' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create Category' })).toBeInTheDocument();
  });

  test('loads and displays transactions', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      order: jest.fn().mockResolvedValue({ data: mockTransactions, error: null }),
    });

    render(<Dashboard />);
    
    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByText('Test Store')).toBeInTheDocument();
      expect(screen.getByText('Salary')).toBeInTheDocument();
    });
  });

  test('opens and closes modals', async () => {
    render(<Dashboard />);
    await waitFor(() => expect(screen.queryByRole('progressbar')).not.toBeInTheDocument());
    
    // Check that modals are initially closed
    expect(screen.queryByText('AddTransaction Mock')).not.toBeInTheDocument();
    
    // Open add transaction modal
    fireEvent.click(screen.getByRole('button', { name: '+ Add Transaction' }));
    
    // Check that modal is open
    expect(screen.getByText('AddTransaction Mock')).toBeInTheDocument();
    
    // Close modal
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    
    // Check that modal is closed
    await waitFor(() => {
      expect(screen.queryByText('AddTransaction Mock')).not.toBeInTheDocument();
    });
  });

  test('opens and closes category and preferences modals', async () => {
    const mockToggle = jest.fn();
    (useThemeContext as jest.Mock).mockReturnValue({
      mode: 'light',
      toggleTheme: mockToggle,
    });
    render(<Dashboard />);
    await waitFor(() => expect(screen.queryByRole('progressbar')).not.toBeInTheDocument());

    // Toggle theme is the 3rd button (index 2) after Create Category and + Add Transaction
    const toggleBtn = screen.getAllByRole('button')[2];
    fireEvent.click(toggleBtn);
    expect(mockToggle).toHaveBeenCalled();

    // Create Category Modal
    fireEvent.click(screen.getByRole('button', { name: 'Create Category' }));
    await waitFor(() => {
      expect(screen.getByText('CreateCategory Mock')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Close Category' }));
    await waitFor(() => {
      expect(screen.queryByText('CreateCategory Mock')).not.toBeInTheDocument();
    });

    // Preferences Modal
    fireEvent.click(screen.getByRole('button', { name: 'settings' }));
    await waitFor(() => {
      expect(screen.getByText('Preferences Mock')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Close Preferences' }));
    await waitFor(() => {
      expect(screen.queryByText('Preferences Mock')).not.toBeInTheDocument();
    });
  });

  test('handles transaction deletion', async () => {
    jest.spyOn(window, 'alert').mockImplementation(() => {});
    const mockDelete = jest.fn().mockReturnThis();
    const mockEq = jest.fn().mockResolvedValue({ error: null });
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      order: jest.fn().mockResolvedValue({ data: mockTransactions, error: null }),
      delete: mockDelete,
    });
    // Override the general eq for delete chaining
    mockDelete.mockReturnValue({ eq: mockEq });

    render(<Dashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Test Store')).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByRole('button', { name: 'delete' });
    fireEvent.click(deleteButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('Confirm Delete')).toBeInTheDocument();
    });

    const confirmButton = screen.getByRole('button', { name: 'Delete' });
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(mockDelete).toHaveBeenCalled();
      expect(mockEq).toHaveBeenCalledWith('id', 'tx-1');
    });
  });

  test('handles editing transaction', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      order: jest.fn().mockResolvedValue({ data: mockTransactions, error: null }),
    });

    render(<Dashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Test Store')).toBeInTheDocument();
    });

    const editButtons = screen.getAllByRole('button', { name: 'edit' });
    fireEvent.click(editButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('EditTransaction Mock')).toBeInTheDocument();
    });
  });
});