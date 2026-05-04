import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { TransactionType, Transaction } from '../types';
import {
  Box,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';

export const AddTransaction: React.FC<{ initialTransaction?: Transaction | null, onTransactionAdded?: () => void }> = ({ initialTransaction, onTransactionAdded }) => {
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState<string>('');
  const [merchant, setMerchant] = useState('');
  const [currency, setCurrency] = useState('EUR');
  const [type, setType] = useState<TransactionType>('expense');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [categories, setCategories] = useState<any[]>([]);
  const [categoryId, setCategoryId] = useState<string>('');

  useEffect(() => {
    if (initialTransaction) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAmount(initialTransaction.amount_original.toString());
      setMerchant(initialTransaction.merchant_or_source);
      setCurrency(initialTransaction.currency_original);
      setType(initialTransaction.type);
      setCategoryId(initialTransaction.category_id || '');
    }
  }, [initialTransaction]);

  useEffect(() => {
    const fetchInitialData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch categories
      const { data: categoriesData, error: categoriesError } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', user.id);
      if (!categoriesError && categoriesData) {
        setCategories(categoriesData);
      }

      // Fetch user preferences for default currency
      const { data: prefData, error: prefError } = await supabase
        .from('user_preferences')
        .select('home_currency')
        .eq('user_id', user.id)
        .single();
      if (!prefError && prefData && prefData.home_currency) {
        setCurrency(prefData.home_currency);
      }
    };
    fetchInitialData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();

    const transactionData = {
      user_id: user?.id,
      amount_original: parseFloat(amount),
      currency_original: currency,
      merchant_or_source: merchant,
      category_id: categoryId || null,
      type: type,
      transaction_date: initialTransaction ? initialTransaction.transaction_date : new Date().toISOString(),
    };

    let error;
    if (initialTransaction?.id) {
      const { error: updateError } = await supabase
        .from('transactions')
        .update(transactionData)
        .eq('id', initialTransaction.id);
      error = updateError;
    } else {
      const { error: insertError } = await supabase
        .from('transactions')
        .insert([transactionData]);
      error = insertError;
    }

    setLoading(false);
    if (error) alert(error.message);
    else {
      setAmount('');
      setMerchant('');
      setCategoryId('');
      if (onTransactionAdded) {
        onTransactionAdded();
      }
    }
  };

  const handleTypeChange = (
    _event: React.MouseEvent<HTMLElement>,
    newType: TransactionType | null,
  ) => {
    if (newType !== null) {
      setType(newType);
      setCategoryId('');
    }
  };

  const filteredCategories = categories.filter(c => c.type === type);

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3, p: 2 }}>
      <Typography variant="h5" component="h2" gutterBottom>
        {initialTransaction ? 'Edit Transaction' : 'Add Transaction'}
      </Typography>

      <ToggleButtonGroup
        color={type === 'expense' ? 'error' : 'success'}
        value={type}
        exclusive
        onChange={handleTypeChange}
        fullWidth
      >
        <ToggleButton value="expense">Expense</ToggleButton>
        <ToggleButton value="income">Income</ToggleButton>
      </ToggleButtonGroup>

      <TextField
        label="Amount"
        type="number"
        variant="outlined"
        required
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        fullWidth
        slotProps={{ htmlInput: { step: "0.01", min: "0" } }}
      />

      <FormControl fullWidth>
        <InputLabel id="currency-label">Currency</InputLabel>
        <Select
          labelId="currency-label"
          value={currency}
          label="Currency"
          onChange={(e) => setCurrency(e.target.value)}
        >
          <MenuItem value="EUR">EUR (€)</MenuItem>
          <MenuItem value="INR">INR (₹)</MenuItem>
          <MenuItem value="USD">USD ($)</MenuItem>
        </Select>
      </FormControl>

      <FormControl fullWidth>
        <InputLabel id="category-label">Category</InputLabel>
        <Select
          labelId="category-label"
          value={categoryId}
          label="Category"
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <MenuItem value=""><em>None</em></MenuItem>
          {categoryId && !filteredCategories.some(c => c.id === categoryId) && (
            <MenuItem value={categoryId} sx={{ display: 'none' }}></MenuItem>
          )}
          {filteredCategories.map((cat) => (
            <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
          ))}
        </Select>
      </FormControl>

      <TextField
        label={type === 'expense' ? "Merchant (e.g. Lidl)" : "Source (e.g. Salary)"}
        variant="outlined"
        required
        value={merchant}
        onChange={(e) => setMerchant(e.target.value)}
        fullWidth
      />

      <Button
        type="submit"
        variant="contained"
        color="primary"
        disabled={loading}
        fullWidth
        size="large"
      >
        {loading ? 'Saving...' : (initialTransaction ? 'Save Changes' : 'Add Transaction')}
      </Button>
    </Box>
  );
};
