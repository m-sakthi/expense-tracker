import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthPage } from '../../src/components/auth';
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
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
    },
  },
}));

describe('AuthPage Component', () => {
  const mockNavigate = jest.fn();
  (useNavigate as jest.Mock).mockReturnValue(mockNavigate);

  beforeEach(() => {
    jest.clearAllMocks();
    (supabase.auth.signUp as jest.Mock).mockResolvedValue({ error: null, data: { session: { user: { id: 'user-123' } } } });
    (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({ error: null, data: { session: { user: { id: 'user-123' } } } });
  });

  test('renders login form correctly', () => {
    render(<MemoryRouter><AuthPage isSignup={false} /></MemoryRouter>);

    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
  });

  test('renders signup form correctly', () => {
    render(<MemoryRouter><AuthPage isSignup={true} /></MemoryRouter>);

    expect(screen.getByRole('heading', { name: 'Sign Up' })).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Register' })).toBeInTheDocument();
  });

  test('handles login submission correctly', async () => {
    render(<MemoryRouter><AuthPage isSignup={false} /></MemoryRouter>);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } });

    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(() => {
      expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });

  test('handles signup submission correctly', async () => {
    render(<MemoryRouter><AuthPage isSignup={true} /></MemoryRouter>);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } });

    fireEvent.click(screen.getByRole('button', { name: 'Register' }));

    await waitFor(() => {
      expect(supabase.auth.signUp).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });

  test('shows alert on auth error', async () => {
    jest.spyOn(window, 'alert').mockImplementation(() => { });
    (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({ error: { message: 'Invalid credentials' }, data: { session: null } });

    render(<MemoryRouter><AuthPage isSignup={false} /></MemoryRouter>);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrongpassword' } });

    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith('Invalid credentials');
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });
});