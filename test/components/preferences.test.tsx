
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Preferences } from '../../src/components/preferences';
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

describe('Preferences Component', () => {
  const mockUser = { id: 'user-123' };

  beforeEach(() => {
    jest.clearAllMocks();
    (supabase.auth.getUser as jest.Mock).mockResolvedValue({ data: { user: mockUser } });
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockReturnThis(),
      upsert: jest.fn().mockResolvedValue({ error: null }),
    });
  });

  test('renders the component with all form elements', () => {
    render(<Preferences />);
    
    expect(screen.getByText('User Preferences')).toBeInTheDocument();
    expect(screen.getByLabelText('Default Currency')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save Preferences' })).toBeInTheDocument();
  });

  test('handles form submission correctly', async () => {
    const mockUpsert = jest.fn().mockResolvedValue({ error: null });
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockReturnThis(),
      upsert: mockUpsert,
    });

    render(<Preferences />);
    
    fireEvent.mouseDown(screen.getByRole('combobox'));
    fireEvent.click(screen.getByText(/USD \(\$\)/i));
    
    fireEvent.click(screen.getByRole('button', { name: 'Save Preferences' }));
    
    await waitFor(() => {
      expect(mockUpsert).toHaveBeenCalledWith(
        { user_id: mockUser.id, home_currency: 'USD', updated_at: expect.any(String) },
        { onConflict: 'user_id' }
      );
    });
  });

  test('updates form state correctly', () => {
    render(<Preferences />);
    
    fireEvent.mouseDown(screen.getByRole('combobox'));
    fireEvent.click(screen.getByText(/INR \(₹\)/i));
    
    expect(screen.getByRole('combobox')).toHaveTextContent(/INR \(₹\)/i);
  });

  test('calls onPreferencesUpdated callback on success', async () => {
    const mockOnUpdated = jest.fn();
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: { home_currency: 'EUR' }, error: null }),
      upsert: jest.fn().mockResolvedValue({ error: null }),
    });

    render(<Preferences onPreferencesUpdated={mockOnUpdated} />);

    await waitFor(() => {
      expect(screen.getByLabelText('Default Currency')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Save Preferences' }));

    await waitFor(() => {
      expect(mockOnUpdated).toHaveBeenCalled();
    });
  });

  test('handles no user during save', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: { home_currency: 'EUR' }, error: null }),
    });

    render(<Preferences />);

    await waitFor(() => {
      expect(screen.getByLabelText('Default Currency')).toBeInTheDocument();
    });

    // Mock no user before save
    (supabase.auth.getUser as jest.Mock).mockResolvedValue({ data: { user: null } });

    fireEvent.click(screen.getByRole('button', { name: 'Save Preferences' }));

    await waitFor(() => {
      expect(screen.queryByText('Preferences updated successfully!')).not.toBeInTheDocument();
    });
  });

  test('handles error on save', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: { home_currency: null }, error: null }),
      upsert: jest.fn().mockResolvedValue({ error: { message: 'Failed to update' } }),
    });

    render(<Preferences />);

    await waitFor(() => {
      expect(screen.getByLabelText('Default Currency')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Save Preferences' }));

    await waitFor(() => {
      expect(screen.getByText('Failed to update')).toBeInTheDocument();
    });
  });
});