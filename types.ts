export type DatasetSource = 'demo-local' | 'plaid-sandbox';

export interface DatasetMetadata {
  source: DatasetSource;
  mode: 'demo' | 'sandbox';
  generatedAt: string;
  institution: string;
  itemId?: string;
  note: string;
}

export interface BankAccount {
  id: string;
  name: string;
  officialName?: string;
  type: string;
  subtype?: string;
  mask?: string;
  current: number | null;
  available: number | null;
  limit?: number | null;
  currency: string;
  isLiability: boolean;
}

export interface BankTransaction {
  id: string;
  accountId: string;
  name: string;
  merchant?: string;
  amount: number;
  date: string;
  category: string;
  pending: boolean;
  currency: string;
}

export interface BankDataset {
  metadata: DatasetMetadata;
  accounts: BankAccount[];
  transactions: BankTransaction[];
}

export interface SpendingCategory {
  category: string;
  amount: number;
  count: number;
}
