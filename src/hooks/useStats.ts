import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export const useStats = () => {
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [totalIncome, setTotalIncome] = useState(0);

  const fetchStats = async () => {
    const { data } = await supabase
      .from('transactions')
      .select('amount_reporting, type');

    if (data) {
      const exp = data.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount_reporting, 0);
      const inc = data.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount_reporting, 0);
      setTotalExpenses(exp);
      setTotalIncome(inc);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchStats();
  }, []);

  return { totalExpenses, totalIncome, netSavings: totalIncome - totalExpenses };
};