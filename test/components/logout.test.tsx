import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LogoutButton } from '../../src/components/logout';
import { supabase } from '../../src/lib/supabase';
import { MemoryRouter, useNavigate } from 'react-router-dom';
// Mock react-router-dom
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
}));

// Mock supabase
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    auth: {
      signOut: jest.fn(),
    },
  },
}));

describe('LogoutButton Component', () => {
  const mockNavigate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useNavigate as jest.Mock).mockReturnValue(mockNavigate);
    (supabase.auth.signOut as jest.Mock).mockResolvedValue({ error: null });
  });

  test('renders the logout button', () => {
    render(<MemoryRouter><LogoutButton /></MemoryRouter>);

    expect(screen.getByRole('button', { name: 'Logout' })).toBeInTheDocument();
  });

  test('handles logout correctly', async () => {
    render(<MemoryRouter><LogoutButton /></MemoryRouter>);

    fireEvent.click(screen.getByRole('button', { name: 'Logout' }));

    await waitFor(() => {
      expect(supabase.auth.signOut).toHaveBeenCalled();
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });
  });

  test('handles logout error correctly', async () => {
    (supabase.auth.signOut as jest.Mock).mockResolvedValue({ error: { message: 'Logout failed' } });

    render(<MemoryRouter><LogoutButton /></MemoryRouter>);

    fireEvent.click(screen.getByRole('button', { name: 'Logout' }));

    expect(supabase.auth.signOut).toHaveBeenCalled();
  });
});