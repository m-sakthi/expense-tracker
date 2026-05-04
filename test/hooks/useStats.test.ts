import { renderHook, waitFor } from '@testing-library/react';
import { useStats } from '../../src/hooks/useStats';
import { supabase } from '../../src/lib/supabase';

jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    from: jest.fn()
  }
}));

describe('useStats Hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('fetches and calculates stats correctly', async () => {
    const mockData = [
      { amount_reporting: 100, type: 'income' },
      { amount_reporting: 200, type: 'income' },
      { amount_reporting: 50, type: 'expense' }
    ];

    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockResolvedValue({ data: mockData, error: null })
    });

    const { result } = renderHook(() => useStats());

    // Initially 0
    expect(result.current.totalIncome).toBe(0);
    expect(result.current.totalExpenses).toBe(0);
    expect(result.current.netSavings).toBe(0);

    // Wait for the fetch
    await waitFor(() => {
      expect(result.current.totalIncome).toBe(300);
      expect(result.current.totalExpenses).toBe(50);
      expect(result.current.netSavings).toBe(250);
    });
  });

  test('handles null data gracefully', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockResolvedValue({ data: null, error: { message: 'Network error' } })
    });

    const { result } = renderHook(() => useStats());

    await waitFor(() => {
      expect(result.current.totalIncome).toBe(0);
    });
  });
});
