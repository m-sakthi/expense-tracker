import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import {
  Box,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Typography,
  Alert
} from '@mui/material';

export const Preferences: React.FC<{ onPreferencesUpdated?: () => void }> = ({ onPreferencesUpdated }) => {
  const [loading, setLoading] = useState(false);
  const [currency, setCurrency] = useState('EUR');
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    const fetchPreferences = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('user_preferences')
        .select('home_currency')
        .eq('user_id', user.id)
        .single();

      if (!error && data) {
        setCurrency(data.home_currency || 'EUR');
      }
    };
    fetchPreferences();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const { error } = await supabase
      .from('user_preferences')
      .upsert(
        { user_id: user.id, home_currency: currency, updated_at: new Date().toISOString() },
        { onConflict: 'user_id' }
      );

    setLoading(false);
    if (error) {
      setMessage({ type: 'error', text: error.message });
    } else {
      setMessage({ type: 'success', text: 'Preferences updated successfully!' });
      if (onPreferencesUpdated) {
        onPreferencesUpdated();
      }
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3, p: 2 }}>
      <Typography variant="h5" component="h2" gutterBottom>
        User Preferences
      </Typography>

      {message && (
        <Alert severity={message.type}>
          {message.text}
        </Alert>
      )}

      <FormControl fullWidth>
        <InputLabel id="home-currency-label">Default Currency</InputLabel>
        <Select
          labelId="home-currency-label"
          value={currency}
          label="Default Currency"
          onChange={(e) => setCurrency(e.target.value)}
        >
          <MenuItem value="EUR">EUR (€)</MenuItem>
          <MenuItem value="INR">INR (₹)</MenuItem>
          <MenuItem value="USD">USD ($)</MenuItem>
        </Select>
      </FormControl>

      <Button
        type="submit"
        variant="contained"
        color="primary"
        disabled={loading}
        fullWidth
        size="large"
      >
        {loading ? 'Saving...' : 'Save Preferences'}
      </Button>
    </Box>
  );
};
