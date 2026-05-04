export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id?: string;
  user_id?: string;
  transaction_date: string;
  type: TransactionType;
  amount_original: number;
  currency_original: string;
  amount_reporting?: number;
  reporting_currency?: string;
  category_id?: string;
  merchant_or_source: string;
}

export interface UserPreferences {
  home_currency: string;
}
