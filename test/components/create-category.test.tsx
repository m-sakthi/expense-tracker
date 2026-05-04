
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CreateCategory } from '../../src/components/create-category';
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

describe('CreateCategory Component', () => {
  const mockUser = { id: 'user-123' };

  beforeEach(() => {
    jest.clearAllMocks();
    (supabase.auth.getUser as jest.Mock).mockResolvedValue({ data: { user: mockUser } });
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      insert: jest.fn().mockResolvedValue({ error: null }),
    });
  });

  test('renders the component with all form elements', () => {
    render(<CreateCategory />);

    expect(screen.getByText('Add New Category')).toBeInTheDocument();
    expect(screen.getByText('Expense')).toBeInTheDocument();
    expect(screen.getByText('Income')).toBeInTheDocument();
    expect(screen.getByLabelText(/Category Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Parent Category \(Optional\)/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save Category' })).toBeInTheDocument();
  });

  test('handles form submission correctly', async () => {
    const mockInsert = jest.fn().mockResolvedValue({ error: null });
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      insert: mockInsert,
    });

    render(<CreateCategory />);

    fireEvent.change(screen.getByLabelText(/Category Name/i), { target: { value: 'New Category' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Category' }));

    await waitFor(() => {
      expect(mockInsert).toHaveBeenCalledWith([
        {
          name: 'New Category',
          type: 'expense',
          parent_id: null,
          user_id: mockUser.id,
        },
      ]);
    });
  });

  test('toggles type and creates income category with callback', async () => {
    const mockOnAdded = jest.fn();
    const mockInsert = jest.fn().mockResolvedValue({ error: null });

    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockResolvedValue({ data: [{ id: '1', name: 'Existing', type: 'income' }], error: null }),
      insert: mockInsert,
    });

    render(<CreateCategory onCategoryAdded={mockOnAdded} />);

    // Wait for categories to fetch
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Save Category' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Income' }));

    fireEvent.change(screen.getByLabelText(/Category Name/i), { target: { value: 'Salary' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Category' }));

    await waitFor(() => {
      expect(mockOnAdded).toHaveBeenCalled();
      expect(mockInsert).toHaveBeenCalledWith([
        {
          name: 'Salary',
          type: 'income',
          parent_id: null,
          user_id: mockUser.id,
        },
      ]);
    });
  });

  test('handles insertion error', async () => {
    jest.spyOn(window, 'alert').mockImplementation(() => { });
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockResolvedValue({ data: [], error: null }),
      insert: jest.fn().mockResolvedValue({ error: { message: 'Insert error' } }),
    });

    render(<CreateCategory />);

    fireEvent.change(screen.getByLabelText(/Category Name/i), { target: { value: 'Fail' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Category' }));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith('Insert error');
    });
  });

  test('updates form state correctly', () => {
    render(<CreateCategory />);

    fireEvent.change(screen.getByLabelText(/Category Name/i), { target: { value: 'Test Category' } });

    expect(screen.getByLabelText(/Category Name/i)).toHaveValue('Test Category');
  });
});