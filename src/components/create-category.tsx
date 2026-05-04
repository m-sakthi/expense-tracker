import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  Box,
  Button,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';

export const CreateCategory: React.FC<{ onCategoryAdded?: () => void }> = ({ onCategoryAdded }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [parentId, setParentId] = useState<string>('');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [existingCategories, setExistingCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    const fetchCategories = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', user.id);
      if (!error && data) {
        setExistingCategories(data);
      }
    };
    fetchCategories();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from('categories').insert([{ 
      name, 
      type, 
      parent_id: parentId || null,
      user_id: user?.id 
    }]);
    setLoading(false);

    if (!error) {
      setName('');
      setParentId('');
      if (onCategoryAdded) {
        onCategoryAdded();
      }
    } else {
      alert(error.message);
    }
  };

  return (
    <Box component="form" onSubmit={handleCreate} sx={{ display: 'flex', flexDirection: 'column', gap: 3, p: 2 }}>
      <Typography variant="h5" component="h2" gutterBottom>
        Add New Category
      </Typography>

      <ToggleButtonGroup
        color={type === 'expense' ? 'error' : 'success'}
        value={type}
        exclusive
        onChange={(_e, newType) => { 
          if (newType !== null) {
            setType(newType);
            setParentId(''); // reset parent on type change
          }
        }}
        fullWidth
      >
        <ToggleButton value="expense">Expense</ToggleButton>
        <ToggleButton value="income">Income</ToggleButton>
      </ToggleButtonGroup>

      <TextField
        label="Category Name"
        variant="outlined"
        required
        fullWidth
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Groceries, Rent, Salary, etc."
      />

      <FormControl fullWidth>
        <InputLabel id="parent-category-label">Parent Category (Optional)</InputLabel>
        <Select
          labelId="parent-category-label"
          value={parentId}
          label="Parent Category (Optional)"
          onChange={(e) => setParentId(e.target.value)}
        >
          <MenuItem value=""><em>None</em></MenuItem>
          {existingCategories
            .filter((c) => c.type === type)
            .map((cat) => (
              <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
          ))}
        </Select>
      </FormControl>

      <Button
        type="submit"
        variant="contained"
        color="primary"
        size="large"
        disabled={loading}
        fullWidth
      >
        {loading ? 'Saving...' : 'Save Category'}
      </Button>
    </Box>
  );
};
