// Utility functions for exporting data to CSV

export interface ExportableTransaction {
  id: number;
  type: 'deposit' | 'withdrawal';
  amount: number;
  status: string;
  txHash?: string;
  createdAt: string;
  approvedAt?: string;
  xnrtIssued?: number;
}

export function exportToCSV(data: ExportableTransaction[], filename: string) {
  // Create CSV headers
  const headers = [
    'ID',
    'Type',
    'Amount (USDT)',
    'XNRT Issued',
    'Status',
    'Transaction Hash',
    'Created At',
    'Approved At'
  ];

  // Convert data to CSV rows
  const csvRows = data.map(transaction => [
    transaction.id,
    transaction.type,
    transaction.amount,
    transaction.xnrtIssued || 0,
    transaction.status,
    transaction.txHash || '',
    new Date(transaction.createdAt).toLocaleString(),
    transaction.approvedAt ? new Date(transaction.approvedAt).toLocaleString() : ''
  ]);

  // Combine headers and rows
  const csvContent = [headers, ...csvRows]
    .map(row => row.map(field => `"${field}"`).join(','))
    .join('\n');

  // Create and download file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

export function exportUserTransactionHistory(deposits: any[], withdrawals: any[]) {
  const transactions: ExportableTransaction[] = [
    ...deposits.map(d => ({
      id: d.id,
      type: 'deposit' as const,
      amount: d.amount,
      status: d.status,
      txHash: d.txHash,
      createdAt: d.createdAt,
      approvedAt: d.approvedAt,
      xnrtIssued: d.xnrtIssued
    })),
    ...withdrawals.map(w => ({
      id: w.id,
      type: 'withdrawal' as const,
      amount: w.amount,
      status: w.status,
      txHash: w.txHash,
      createdAt: w.createdAt,
      approvedAt: w.approvedAt,
      xnrtIssued: 0
    }))
  ];

  // Sort by creation date (newest first)
  transactions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  exportToCSV(transactions, 'transaction_history');
}

export function exportAdminData(data: any[], type: 'deposits' | 'withdrawals') {
  const transactions: ExportableTransaction[] = data.map(item => ({
    id: item.id,
    type: type === 'deposits' ? 'deposit' as const : 'withdrawal' as const,
    amount: item.amount,
    status: item.status,
    txHash: item.txHash,
    createdAt: item.createdAt,
    approvedAt: item.approvedAt,
    xnrtIssued: item.xnrtIssued || 0
  }));

  exportToCSV(transactions, `admin_${type}`);
}