
import { render, screen, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App';
import { supabase } from '../src/lib/supabase';

// Mock components
jest.mock('../src/components/auth', () => ({
  AuthPage: () => <div>AuthPage Mock</div>
}));
jest.mock('../src/components/dashboard', () => ({
  Dashboard: () => <div>Dashboard Mock</div>
}));
jest.mock('../src/components/add-transactions', () => ({
  AddTransaction: () => <div>AddTransaction Mock</div>
}));

// Mock supabase
jest.mock('../src/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn(),
      onAuthStateChange: jest.fn()
    }
  }
}));

describe('App Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('shows nothing while loading and tests unsubscribe', () => {
    const unsubscribe = jest.fn();
    (supabase.auth.getSession as jest.Mock).mockReturnValue(new Promise(() => {})); // Never resolves
    (supabase.auth.onAuthStateChange as jest.Mock).mockReturnValue({ data: { subscription: { unsubscribe } } });

    const { container, unmount } = render(<MemoryRouter><App /></MemoryRouter>);
    expect(container).toBeEmptyDOMElement();
    
    // Unmount to trigger unsubscribe
    unmount();
    expect(unsubscribe).toHaveBeenCalled();
  });

  test('renders auth page when not logged in', async () => {
    (supabase.auth.getSession as jest.Mock).mockResolvedValue({ data: { session: null } });
    (supabase.auth.onAuthStateChange as jest.Mock).mockReturnValue({ data: { subscription: { unsubscribe: jest.fn() } } });

    render(<MemoryRouter initialEntries={['/login']}><App /></MemoryRouter>);

    await waitFor(() => {
      expect(screen.getByText('AuthPage Mock')).toBeInTheDocument();
    });
  });

  test('renders dashboard when logged in', async () => {
    (supabase.auth.getSession as jest.Mock).mockResolvedValue({ data: { session: { user: { id: '123' } } } });
    (supabase.auth.onAuthStateChange as jest.Mock).mockReturnValue({ data: { subscription: { unsubscribe: jest.fn() } } });

    render(<MemoryRouter initialEntries={['/dashboard']}><App /></MemoryRouter>);

    await waitFor(() => {
      expect(screen.getByText('Dashboard Mock')).toBeInTheDocument();
    });
  });

  test('redirects to dashboard when accessing login while logged in', async () => {
    (supabase.auth.getSession as jest.Mock).mockResolvedValue({ data: { session: { user: { id: '123' } } } });
    (supabase.auth.onAuthStateChange as jest.Mock).mockReturnValue({ data: { subscription: { unsubscribe: jest.fn() } } });

    render(<MemoryRouter initialEntries={['/login']}><App /></MemoryRouter>);

    await waitFor(() => {
      expect(screen.getByText('Dashboard Mock')).toBeInTheDocument();
    });
  });

  test('updates session on auth state change', async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let authStateCallback: any = null;
    (supabase.auth.getSession as jest.Mock).mockReturnValue(new Promise(() => {})); // Never resolves initially
    (supabase.auth.onAuthStateChange as jest.Mock).mockImplementation((callback) => {
      authStateCallback = callback;
      return { data: { subscription: { unsubscribe: jest.fn() } } };
    });

    render(<MemoryRouter initialEntries={['/dashboard']}><App /></MemoryRouter>);

    // Trigger auth state change manually
    act(() => {
      if (authStateCallback) {
        authStateCallback('SIGNED_IN', { user: { id: '456' } });
      }
    });

    await waitFor(() => {
      expect(screen.getByText('Dashboard Mock')).toBeInTheDocument();
    });
  });
});
