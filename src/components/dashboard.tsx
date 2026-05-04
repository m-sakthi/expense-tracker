import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { AddTransaction } from './add-transactions';
import { CreateCategory } from './create-category';
import { Preferences } from './preferences';
import { LogoutButton } from './logout';
import {
  Container,
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Dialog,
  DialogContent,
  Avatar,
  ListItemAvatar,
  IconButton,
  CircularProgress,
  DialogTitle,
  DialogContentText,
  DialogActions
} from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import SettingsIcon from '@mui/icons-material/Settings';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

import type { Transaction } from '../types';
import { useThemeContext } from '../ThemeContext';

export const Dashboard = () => {
  const { mode, toggleTheme } = useThemeContext();
  const [expenses, setExpenses] = useState<Transaction[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isPreferencesModalOpen, setIsPreferencesModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Metrics
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [balance, setBalance] = useState(0);

  const calculateMetrics = (data: Transaction[]) => {
    let income = 0;
    let expense = 0;

    data.forEach(tx => {
      if (tx.type === 'income') {
        income += tx.amount_original;
      } else if (tx.type === 'expense') {
        expense += tx.amount_original;
      }
    });

    setTotalIncome(income);
    setTotalExpense(expense);
    setBalance(income - expense);
  };

  const loadData = async () => {
    setIsLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', user?.id)
      .order('transaction_date', { ascending: false });

    if (!error && data) {
      setExpenses(data);
      calculateMetrics(data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDeleteTransaction = async (id: string | null) => {
    if (!id) return;
    setIsDeleting(true);
    const { error } = await supabase.from('transactions').delete().eq('id', id);
    if (error) {
      alert(error.message);
    } else {
      await loadData();
    }
    setIsDeleting(false);
    setDeleteConfirmId(null);
  };

  const formatCurrency = (amount: number, currency: string = 'EUR') => {
    return new Intl.NumberFormat('en-IE', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4">
          Dashboard
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Button variant="outlined" onClick={() => setIsCategoryModalOpen(true)}>
            Create Category
          </Button>
          <Button variant="contained" onClick={() => setIsAddModalOpen(true)}>
            + Add Transaction
          </Button>
          <IconButton onClick={toggleTheme} color="inherit">
            {mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
          </IconButton>
          <IconButton onClick={() => setIsPreferencesModalOpen(true)} color="inherit" aria-label="settings">
            <SettingsIcon />
          </IconButton>
          <LogoutButton />
        </Box>
      </Box>

      {/* MUI Dialog for Add Transaction */}
      <Dialog
        open={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingTransaction(null);
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogContent>
          <AddTransaction
            initialTransaction={editingTransaction}
            onTransactionAdded={() => {
              loadData();
              setIsAddModalOpen(false);
              setEditingTransaction(null);
            }}
          />
        </DialogContent>
      </Dialog>

      {/* MUI Dialog for Create Category */}
      <Dialog
        open={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogContent>
          <CreateCategory onCategoryAdded={() => {
            setIsCategoryModalOpen(false);
          }} />
        </DialogContent>
      </Dialog>

      {/* MUI Dialog for Preferences */}
      <Dialog
        open={isPreferencesModalOpen}
        onClose={() => setIsPreferencesModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogContent>
          <Preferences onPreferencesUpdated={() => {
            setIsPreferencesModalOpen(false);
          }} />
        </DialogContent>
      </Dialog>

      {/* MUI Dialog for Delete Confirmation */}
      <Dialog
        open={!!deleteConfirmId}
        onClose={() => !isDeleting && setDeleteConfirmId(null)}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this transaction? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmId(null)} disabled={isDeleting}>Cancel</Button>
          <Button onClick={() => handleDeleteTransaction(deleteConfirmId)} color="error" disabled={isDeleting}>
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card elevation={0} sx={{
            background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
            color: 'white'
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', mr: 2 }}>
                  <AccountBalanceWalletIcon />
                </Avatar>
                <Typography variant="subtitle2">
                  Total Balance
                </Typography>
              </Box>
              <Typography variant="h3" component="div">
                {formatCurrency(balance)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card elevation={0} sx={{
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: 'white'
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', mr: 2 }}>
                  <TrendingUpIcon />
                </Avatar>
                <Typography variant="subtitle2" >
                  Total Income
                </Typography>
              </Box>
              <Typography variant="h3" component="div">
                {formatCurrency(totalIncome)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card elevation={0} sx={{
            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
            color: 'white'
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', mr: 2 }}>
                  <TrendingDownIcon />
                </Avatar>
                <Typography variant="subtitle2">
                  Total Expenses
                </Typography>
              </Box>
              <Typography variant="h3" component="div">
                {formatCurrency(totalExpense)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid >

      <Card elevation={2}>
        <CardContent>
          <Typography variant="h5" component="h2" gutterBottom>
            Recent Transactions
          </Typography>
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : expenses.length === 0 ? (
            <Typography color="textSecondary">No transactions found. Add one to get started!</Typography>
          ) : (
            <List>
              {expenses.map((tx) => (
                <ListItem key={tx.id} divider>
                  <ListItemAvatar>
                    <Avatar sx={{
                      bgcolor: tx.type === 'income' ? 'success.light' : 'error.light',
                      color: tx.type === 'income' ? 'success.dark' : 'error.dark'
                    }}>
                      {tx.type === 'income' ? <AttachMoneyIcon /> : <ShoppingBagIcon />}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={tx.merchant_or_source}
                    secondary={formatDate(tx.transaction_date)}
                  />
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography
                      variant="h6"
                      color={tx.type === 'income' ? 'success.main' : 'error.main'}
                    >
                      {tx.type === 'income' ? '+' : '-'} {formatCurrency(tx.amount_original, tx.currency_original)}
                    </Typography>
                    <Box>
                      <IconButton aria-label="edit" onClick={() => {
                        setEditingTransaction(tx);
                        setIsAddModalOpen(true);
                      }}>
                        <EditIcon />
                      </IconButton>
                      <IconButton edge="end" aria-label="delete" onClick={() => tx.id ? setDeleteConfirmId(tx.id) : undefined}>
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>
                </ListItem>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
    </Container >
  );
};