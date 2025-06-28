import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  Wallet as WalletIcon, 
  Upload, 
  Download, 
  History, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  DollarSign,
  ArrowUpRight,
  ArrowDownLeft,
  Copy,
  ExternalLink,
  Info
} from 'lucide-react';

interface WalletData {
  balance: number;
  updatedAt: string;
}

interface DepositData {
  id: number;
  amount: number;
  txHash: string;
  proofImage: string;
  xnrtIssued: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

interface WithdrawalData {
  id: number;
  amount: number;
  fee: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

interface CompanyInfo {
  walletAddress: string;
  supportedNetworks: {
    [key: string]: {
      name: string;
      symbol: string;
      contractAddress: string;
      chainId?: number;
      rpcUrl?: string;
      explorerUrl?: string;
    };
  };
  defaultNetwork: string;
  instructions: string;
}

export default function Wallet() {
  const [depositAmount, setDepositAmount] = useState('');
  const [txHash, setTxHash] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [selectedNetwork, setSelectedNetwork] = useState('BSC');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch wallet balance
  const { data: walletData, isLoading: walletLoading } = useQuery<WalletData>({
    queryKey: ['/api/wallet-module/wallet'],
    queryFn: async () => {
      const response = await fetch('/api/wallet-module/wallet', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const result = await response.json();
      return result.data;
    },
  });

  // Fetch deposit history
  const { data: deposits = [], isLoading: depositsLoading } = useQuery<DepositData[]>({
    queryKey: ['/api/wallet-module/user/deposits'],
    queryFn: async () => {
      const response = await fetch('/api/wallet-module/user/deposits', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const result = await response.json();
      return result.data;
    },
  });

  // Fetch withdrawal history
  const { data: withdrawals = [], isLoading: withdrawalsLoading } = useQuery<WithdrawalData[]>({
    queryKey: ['/api/wallet-module/user/withdrawals'],
    queryFn: async () => {
      const response = await fetch('/api/wallet-module/user/withdrawals', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const result = await response.json();
      return result.data;
    },
  });

  // Fetch company wallet information
  const { data: companyInfo } = useQuery<CompanyInfo>({
    queryKey: ['/api/wallet-module/company-info'],
    queryFn: async () => {
      const response = await fetch('/api/wallet-module/company-info');
      const result = await response.json();
      return result.data;
    },
    staleTime: 1000 * 60 * 60, // Cache for 1 hour since this rarely changes
  });

  // Helper function to copy wallet address
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Wallet address copied to clipboard",
    });
  };

  // Deposit mutation
  const depositMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch('/api/wallet-module/deposit', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: formData,
      });
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error);
      }
      return result;
    },
    onSuccess: () => {
      toast({
        title: "Deposit Submitted",
        description: "Your deposit has been submitted and is pending admin approval.",
      });
      setDepositAmount('');
      setTxHash('');
      setProofFile(null);
      queryClient.invalidateQueries({ queryKey: ['/api/wallet-module/user/deposits'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Deposit Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Withdrawal mutation
  const withdrawalMutation = useMutation({
    mutationFn: async (amount: number) => {
      const response = await fetch('/api/wallet-module/withdraw', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount }),
      });
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error);
      }
      return result;
    },
    onSuccess: () => {
      toast({
        title: "Withdrawal Requested",
        description: "Your withdrawal request has been submitted for admin approval.",
      });
      setWithdrawAmount('');
      queryClient.invalidateQueries({ queryKey: ['/api/wallet-module/user/withdrawals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet-module/wallet'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Withdrawal Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositAmount || !txHash || !proofFile) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields and upload proof image.",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append('amount', depositAmount);
    formData.append('txHash', txHash);
    formData.append('proofImage', proofFile);

    depositMutation.mutate(formData);
  };

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(withdrawAmount);
    if (!amount || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid withdrawal amount.",
        variant: "destructive",
      });
      return;
    }

    withdrawalMutation.mutate(amount);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'rejected':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
    }
  };

  if (walletLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="h-48 bg-gray-300 rounded"></div>
              <div className="h-48 bg-gray-300 rounded"></div>
              <div className="h-48 bg-gray-300 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-3">
          <WalletIcon className="h-8 w-8 text-purple-400" />
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              XNRT Wallet
            </h1>
            <p className="text-gray-300 text-lg">
              Manage your XNRT tokens and transactions
            </p>
          </div>
        </div>

        {/* Balance Card */}
        <Card className="glass-effect border-purple-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <DollarSign className="h-5 w-5 text-green-400" />
              Current Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-green-400 mb-2">
              {walletData?.balance?.toLocaleString() || '0'} XNRT
            </div>
            <p className="text-gray-400 text-sm">
              Last updated: {walletData?.updatedAt ? new Date(walletData.updatedAt).toLocaleString() : 'Never'}
            </p>
          </CardContent>
        </Card>

        {/* Main Tabs */}
        <Tabs defaultValue="deposit" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="deposit" className="flex items-center gap-2">
              <ArrowUpRight className="h-4 w-4" />
              Deposit
            </TabsTrigger>
            <TabsTrigger value="withdraw" className="flex items-center gap-2">
              <ArrowDownLeft className="h-4 w-4" />
              Withdraw
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="h-4 w-4" />
              History
            </TabsTrigger>
          </TabsList>

          {/* Deposit Tab */}
          <TabsContent value="deposit">
            <Card className="glass-effect border-green-500/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Upload className="h-5 w-5 text-green-400" />
                  Deposit USDT
                </CardTitle>
                <CardDescription className="text-gray-400">
                  Convert USDT to XNRT tokens (1 USDT = 100 XNRT)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Company Wallet Address Display */}
                {companyInfo && (
                  <div className="mb-6 p-4 bg-slate-800/30 rounded-lg border border-blue-500/20">
                    <div className="flex items-center gap-2 mb-3">
                      <Info className="h-5 w-5 text-blue-400" />
                      <h3 className="text-white font-medium">Payment Instructions</h3>
                    </div>
                    <p className="text-gray-300 text-sm mb-3">
                      {companyInfo.instructions}
                    </p>
                    <div className="space-y-4">
                      <div>
                        <Label className="text-gray-300 text-sm mb-2 block">Select Network</Label>
                        <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
                          <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                            <SelectValue placeholder="Select a network" />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-800 border-slate-700">
                            {Object.entries(companyInfo.supportedNetworks).map(([key, network]) => (
                              <SelectItem 
                                key={key} 
                                value={key}
                                className="text-white hover:bg-slate-700 focus:bg-slate-700"
                              >
                                {network.name}
                                {key === 'BSC' && <Badge className="ml-2 bg-green-600 text-white">Recommended</Badge>}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label className="text-gray-300 text-sm">Company Wallet Address ({companyInfo.supportedNetworks[selectedNetwork]?.name})</Label>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex-1 p-3 bg-slate-900/50 rounded border border-slate-600 font-mono text-sm text-white break-all">
                            {companyInfo.walletAddress}
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => copyToClipboard(companyInfo.walletAddress)}
                            className="shrink-0 border-blue-500/50 text-blue-400 hover:bg-blue-500/10"
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="text-xs text-gray-400 space-y-1">
                        <p>• Send USDT on {companyInfo.supportedNetworks[selectedNetwork]?.name} network</p>
                        <p>• Use the wallet address above for this specific network</p>
                        <p>• After sending, submit the transaction hash and proof below</p>
                        <p>• Admin approval required before XNRT tokens are credited</p>
                      </div>
                      
                      {selectedNetwork === 'BSC' && (
                        <Alert className="border-green-500/20 bg-green-500/10">
                          <Info className="h-4 w-4 text-green-400" />
                          <AlertDescription className="text-green-300">
                            BEP-20 (Binance Smart Chain) is our recommended network with low fees and fast transactions.
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  </div>
                )}

                <Separator className="mb-6 bg-slate-700" />
                <form onSubmit={handleDeposit} className="space-y-4">
                  <div>
                    <Label htmlFor="depositAmount" className="text-white">USDT Amount</Label>
                    <Input
                      id="depositAmount"
                      type="number"
                      step="0.01"
                      min="1"
                      placeholder="Enter USDT amount"
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      className="bg-slate-800/50 border-slate-700 text-white"
                    />
                    {depositAmount && (
                      <p className="text-sm text-green-400 mt-1">
                        You will receive: {(parseFloat(depositAmount) * 100).toLocaleString()} XNRT
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="txHash" className="text-white">Transaction Hash</Label>
                    <Input
                      id="txHash"
                      placeholder="Enter transaction hash"
                      value={txHash}
                      onChange={(e) => setTxHash(e.target.value)}
                      className="bg-slate-800/50 border-slate-700 text-white"
                    />
                  </div>

                  <div>
                    <Label htmlFor="proofImage" className="text-white">Proof of Payment</Label>
                    <Input
                      id="proofImage"
                      type="file"
                      accept="image/*"
                      onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                      className="bg-slate-800/50 border-slate-700 text-white file:bg-purple-600 file:text-white file:border-0 file:rounded file:px-3 file:py-1"
                    />
                    <p className="text-sm text-gray-400 mt-1">
                      Upload screenshot or photo of payment confirmation
                    </p>
                  </div>

                  <Button 
                    type="submit" 
                    disabled={depositMutation.isPending}
                    className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                  >
                    {depositMutation.isPending ? 'Submitting...' : 'Submit Deposit'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Withdraw Tab */}
          <TabsContent value="withdraw">
            <Card className="glass-effect border-red-500/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Download className="h-5 w-5 text-red-400" />
                  Withdraw XNRT
                </CardTitle>
                <CardDescription className="text-gray-400">
                  Request withdrawal of your XNRT tokens (1.25% fee applies)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleWithdraw} className="space-y-4">
                  <div>
                    <Label htmlFor="withdrawAmount" className="text-white">XNRT Amount</Label>
                    <Input
                      id="withdrawAmount"
                      type="number"
                      step="1"
                      min="1"
                      placeholder="Enter XNRT amount"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="bg-slate-800/50 border-slate-700 text-white"
                    />
                    {withdrawAmount && (
                      <div className="text-sm text-gray-400 mt-1 space-y-1">
                        <p>Fee (1.25%): {Math.floor(parseFloat(withdrawAmount) * 0.0125)} XNRT</p>
                        <p className="text-red-400">
                          Total deduction: {parseFloat(withdrawAmount) + Math.floor(parseFloat(withdrawAmount) * 0.0125)} XNRT
                        </p>
                      </div>
                    )}
                  </div>

                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-gray-300">
                      Withdrawal requests require admin approval and may take 24-48 hours to process.
                    </AlertDescription>
                  </Alert>

                  <Button 
                    type="submit" 
                    disabled={withdrawalMutation.isPending}
                    variant="destructive"
                    className="w-full"
                  >
                    {withdrawalMutation.isPending ? 'Submitting...' : 'Request Withdrawal'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history">
            <div className="space-y-6">
              {/* Deposits History */}
              <Card className="glass-effect border-blue-500/20">
                <CardHeader>
                  <CardTitle className="text-white">Deposit History</CardTitle>
                </CardHeader>
                <CardContent>
                  {depositsLoading ? (
                    <div className="animate-pulse space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-16 bg-gray-700 rounded"></div>
                      ))}
                    </div>
                  ) : deposits.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">No deposits found</p>
                  ) : (
                    <div className="space-y-3">
                      {deposits.map((deposit) => (
                        <div key={deposit.id} className="flex items-center justify-between p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                          <div className="flex items-center gap-3">
                            {getStatusIcon(deposit.status)}
                            <div>
                              <p className="text-white font-medium">${deposit.amount} USDT</p>
                              <p className="text-sm text-gray-400">
                                {new Date(deposit.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge className={getStatusColor(deposit.status)}>
                              {deposit.status}
                            </Badge>
                            <p className="text-sm text-green-400 mt-1">
                              +{deposit.xnrtIssued} XNRT
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Withdrawals History */}
              <Card className="glass-effect border-orange-500/20">
                <CardHeader>
                  <CardTitle className="text-white">Withdrawal History</CardTitle>
                </CardHeader>
                <CardContent>
                  {withdrawalsLoading ? (
                    <div className="animate-pulse space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-16 bg-gray-700 rounded"></div>
                      ))}
                    </div>
                  ) : withdrawals.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">No withdrawals found</p>
                  ) : (
                    <div className="space-y-3">
                      {withdrawals.map((withdrawal) => (
                        <div key={withdrawal.id} className="flex items-center justify-between p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                          <div className="flex items-center gap-3">
                            {getStatusIcon(withdrawal.status)}
                            <div>
                              <p className="text-white font-medium">{withdrawal.amount} XNRT</p>
                              <p className="text-sm text-gray-400">
                                {new Date(withdrawal.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge className={getStatusColor(withdrawal.status)}>
                              {withdrawal.status}
                            </Badge>
                            <p className="text-sm text-red-400 mt-1">
                              Fee: {withdrawal.fee} XNRT
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}