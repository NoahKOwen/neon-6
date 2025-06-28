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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      <div className="max-w-6xl mx-auto space-y-8 relative z-10">
        {/* Enhanced Header */}
        <div className="text-center space-y-4 py-8">
          <div className="flex items-center justify-center gap-4">
            <div className="relative">
              <WalletIcon className="h-12 w-12 text-purple-400 animate-bounce" />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full animate-ping"></div>
            </div>
            <div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent animate-pulse">
                XNRT Wallet
              </h1>
              <p className="text-gray-300 text-xl mt-2 font-light">
                Secure • Fast • Transparent
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-6 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span>Online</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse delay-500"></div>
              <span>Secure</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse delay-1000"></div>
              <span>24/7 Available</span>
            </div>
          </div>
        </div>

        {/* Enhanced Balance Card */}
        <Card className="glass-effect border-purple-500/20 bg-gradient-to-br from-slate-800/60 to-purple-900/40 backdrop-blur-xl shadow-2xl hover:shadow-purple-500/20 transition-all duration-500 hover:scale-[1.02] transform">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3 text-white text-xl">
              <div className="p-2 bg-gradient-to-r from-green-400 to-emerald-500 rounded-lg shadow-lg">
                <DollarSign className="h-6 w-6 text-white" />
              </div>
              Current Balance
              <div className="ml-auto flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-400 text-sm font-normal">Live</span>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-4">
              <div className="text-5xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent mb-3 animate-pulse">
                {walletData?.balance?.toLocaleString() || '0'} XNRT
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-800/30 rounded-xl border border-slate-700/50">
                <div>
                  <p className="text-gray-400 text-sm">Last Updated</p>
                  <p className="text-gray-300 font-medium">
                    {walletData?.updatedAt ? new Date(walletData.updatedAt).toLocaleString() : 'Never'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-gray-400 text-sm">Exchange Rate</p>
                  <p className="text-purple-400 font-medium">1 USDT = 100 XNRT</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Enhanced Main Tabs */}
        <Tabs defaultValue="deposit" className="space-y-8">
          <TabsList className="grid w-full grid-cols-3 bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-2 rounded-2xl shadow-xl">
            <TabsTrigger 
              value="deposit" 
              className="flex items-center gap-3 py-4 px-6 rounded-xl transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-600 data-[state=active]:to-emerald-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:scale-105 hover:scale-102 text-gray-300 hover:text-white"
            >
              <div className="p-1 bg-green-500/20 rounded-md">
                <ArrowUpRight className="h-4 w-4" />
              </div>
              <span className="font-medium">Deposit</span>
            </TabsTrigger>
            <TabsTrigger 
              value="withdraw" 
              className="flex items-center gap-3 py-4 px-6 rounded-xl transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-pink-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:scale-105 hover:scale-102 text-gray-300 hover:text-white"
            >
              <div className="p-1 bg-red-500/20 rounded-md">
                <ArrowDownLeft className="h-4 w-4" />
              </div>
              <span className="font-medium">Withdraw</span>
            </TabsTrigger>
            <TabsTrigger 
              value="history" 
              className="flex items-center gap-3 py-4 px-6 rounded-xl transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:scale-105 hover:scale-102 text-gray-300 hover:text-white"
            >
              <div className="p-1 bg-blue-500/20 rounded-md">
                <History className="h-4 w-4" />
              </div>
              <span className="font-medium">History</span>
            </TabsTrigger>
          </TabsList>

          {/* Enhanced Deposit Tab */}
          <TabsContent value="deposit" className="space-y-6">
            <Card className="glass-effect border-green-500/20 bg-gradient-to-br from-slate-800/60 to-green-900/20 backdrop-blur-xl shadow-2xl hover:shadow-green-500/20 transition-all duration-500">
              <CardHeader className="pb-6">
                <CardTitle className="text-white flex items-center gap-3 text-2xl">
                  <div className="p-3 bg-gradient-to-r from-green-400 to-emerald-500 rounded-xl shadow-lg animate-pulse">
                    <Upload className="h-6 w-6 text-white" />
                  </div>
                  Deposit USDT
                  <Badge className="ml-auto bg-green-500/20 text-green-400 border-green-400/30 animate-pulse">
                    1 USDT = 100 XNRT
                  </Badge>
                </CardTitle>
                <CardDescription className="text-gray-400 text-lg mt-2">
                  Convert USDT to XNRT tokens with instant processing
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
                  <div className="space-y-3">
                    <Label htmlFor="depositAmount" className="text-white text-lg font-medium flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-green-400" />
                      USDT Amount
                    </Label>
                    <Input
                      id="depositAmount"
                      type="number"
                      step="0.01"
                      min="1"
                      placeholder="Enter USDT amount (minimum 1 USDT)"
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      className="bg-slate-800/50 border-slate-700 text-white text-lg py-4 px-4 rounded-xl focus:border-green-400 focus:ring-2 focus:ring-green-400/20 transition-all duration-300 hover:bg-slate-700/50"
                    />
                    {depositAmount && (
                      <div className="p-4 bg-green-500/10 rounded-xl border border-green-400/20">
                        <p className="text-green-400 font-medium text-lg">
                          You will receive: {(parseFloat(depositAmount) * 100).toLocaleString()} XNRT
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="txHash" className="text-white text-lg font-medium flex items-center gap-2">
                      <ExternalLink className="h-4 w-4 text-blue-400" />
                      Transaction Hash
                    </Label>
                    <Input
                      id="txHash"
                      placeholder="Enter transaction hash from your wallet"
                      value={txHash}
                      onChange={(e) => setTxHash(e.target.value)}
                      className="bg-slate-800/50 border-slate-700 text-white text-lg py-4 px-4 rounded-xl focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all duration-300 hover:bg-slate-700/50"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="proofImage" className="text-white text-lg font-medium flex items-center gap-2">
                      <Upload className="h-4 w-4 text-purple-400" />
                      Proof of Payment
                    </Label>
                    <Input
                      id="proofImage"
                      type="file"
                      accept="image/*"
                      onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                      className="bg-slate-800/50 border-slate-700 text-white file:bg-gradient-to-r file:from-purple-600 file:to-pink-600 file:text-white file:border-0 file:rounded-xl file:px-4 file:py-2 file:font-medium py-4 px-4 rounded-xl focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all duration-300 hover:bg-slate-700/50"
                    />
                    <p className="text-gray-400 text-sm bg-slate-800/30 p-3 rounded-lg">
                      📸 Upload screenshot or photo of payment confirmation from your wallet
                    </p>
                  </div>

                  <Button 
                    type="submit" 
                    disabled={depositMutation.isPending}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-4 px-8 rounded-xl shadow-xl hover:shadow-green-500/30 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-lg"
                  >
                    {depositMutation.isPending ? (
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Processing Deposit...
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <Upload className="h-5 w-5" />
                        Submit Deposit Request
                      </div>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Enhanced Withdraw Tab */}
          <TabsContent value="withdraw" className="space-y-6">
            <Card className="glass-effect border-red-500/20 bg-gradient-to-br from-slate-800/60 to-red-900/20 backdrop-blur-xl shadow-2xl hover:shadow-red-500/20 transition-all duration-500">
              <CardHeader className="pb-6">
                <CardTitle className="text-white flex items-center gap-3 text-2xl">
                  <div className="p-3 bg-gradient-to-r from-red-400 to-pink-500 rounded-xl shadow-lg animate-pulse">
                    <Download className="h-6 w-6 text-white" />
                  </div>
                  Withdraw XNRT
                  <Badge className="ml-auto bg-red-500/20 text-red-400 border-red-400/30 animate-pulse">
                    1.25% Fee
                  </Badge>
                </CardTitle>
                <CardDescription className="text-gray-400 text-lg mt-2">
                  Request withdrawal of your XNRT tokens with admin approval
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleWithdraw} className="space-y-6">
                  <div className="space-y-3">
                    <Label htmlFor="withdrawAmount" className="text-white text-lg font-medium flex items-center gap-2">
                      <Download className="h-4 w-4 text-red-400" />
                      XNRT Amount
                    </Label>
                    <Input
                      id="withdrawAmount"
                      type="number"
                      step="1"
                      min="1"
                      placeholder="Enter XNRT amount to withdraw"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="bg-slate-800/50 border-slate-700 text-white text-lg py-4 px-4 rounded-xl focus:border-red-400 focus:ring-2 focus:ring-red-400/20 transition-all duration-300 hover:bg-slate-700/50"
                    />
                    {withdrawAmount && (
                      <div className="p-4 bg-red-500/10 rounded-xl border border-red-400/20 space-y-2">
                        <div className="flex justify-between text-gray-300">
                          <span>Withdrawal amount:</span>
                          <span className="font-medium">{parseFloat(withdrawAmount).toLocaleString()} XNRT</span>
                        </div>
                        <div className="flex justify-between text-yellow-400">
                          <span>Fee (1.25%):</span>
                          <span className="font-medium">{Math.floor(parseFloat(withdrawAmount) * 0.0125)} XNRT</span>
                        </div>
                        <Separator className="bg-red-400/20" />
                        <div className="flex justify-between text-red-400 font-bold text-lg">
                          <span>Total deduction:</span>
                          <span>{parseFloat(withdrawAmount) + Math.floor(parseFloat(withdrawAmount) * 0.0125)} XNRT</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <Alert className="border-yellow-500/20 bg-yellow-500/10">
                    <AlertCircle className="h-5 w-5 text-yellow-400" />
                    <AlertDescription className="text-yellow-300 text-base">
                      ⏱️ Withdrawal requests require admin approval and may take 24-48 hours to process.
                    </AlertDescription>
                  </Alert>

                  <Button 
                    type="submit" 
                    disabled={withdrawalMutation.isPending}
                    className="w-full bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white font-bold py-4 px-8 rounded-xl shadow-xl hover:shadow-red-500/30 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-lg"
                  >
                    {withdrawalMutation.isPending ? (
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Processing Request...
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <Download className="h-5 w-5" />
                        Request Withdrawal
                      </div>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Enhanced History Tab */}
          <TabsContent value="history" className="space-y-8">
            <div className="space-y-8">
              {/* Enhanced Deposits History */}
              <Card className="glass-effect border-blue-500/20 bg-gradient-to-br from-slate-800/60 to-blue-900/20 backdrop-blur-xl shadow-2xl">
                <CardHeader className="pb-6">
                  <CardTitle className="text-white flex items-center gap-3 text-2xl">
                    <div className="p-3 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-xl shadow-lg">
                      <ArrowUpRight className="h-6 w-6 text-white" />
                    </div>
                    Deposit History
                    <Badge className="ml-auto bg-blue-500/20 text-blue-400 border-blue-400/30">
                      {deposits.length} Records
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {depositsLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse">
                          <div className="h-20 bg-slate-700/50 rounded-xl"></div>
                        </div>
                      ))}
                    </div>
                  ) : deposits.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ArrowUpRight className="h-8 w-8 text-blue-400" />
                      </div>
                      <p className="text-gray-400 text-lg">No deposits found</p>
                      <p className="text-gray-500 text-sm mt-2">Your deposit history will appear here</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {deposits.map((deposit) => (
                        <div key={deposit.id} className="flex items-center justify-between p-6 bg-slate-800/40 rounded-xl border border-slate-700/50 hover:bg-slate-700/40 transition-all duration-300 hover:scale-[1.02] transform">
                          <div className="flex items-center gap-4">
                            <div className="p-2 bg-green-500/20 rounded-lg">
                              {getStatusIcon(deposit.status)}
                            </div>
                            <div>
                              <p className="text-white font-bold text-lg">${deposit.amount} USDT</p>
                              <p className="text-gray-400">
                                {new Date(deposit.createdAt).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </div>
                          </div>
                          <div className="text-right space-y-2">
                            <Badge className={`${getStatusColor(deposit.status)} px-3 py-1 text-sm font-medium`}>
                              {deposit.status.toUpperCase()}
                            </Badge>
                            <p className="text-green-400 font-bold">
                              +{deposit.xnrtIssued.toLocaleString()} XNRT
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Enhanced Withdrawals History */}
              <Card className="glass-effect border-orange-500/20 bg-gradient-to-br from-slate-800/60 to-orange-900/20 backdrop-blur-xl shadow-2xl">
                <CardHeader className="pb-6">
                  <CardTitle className="text-white flex items-center gap-3 text-2xl">
                    <div className="p-3 bg-gradient-to-r from-orange-400 to-red-500 rounded-xl shadow-lg">
                      <ArrowDownLeft className="h-6 w-6 text-white" />
                    </div>
                    Withdrawal History
                    <Badge className="ml-auto bg-orange-500/20 text-orange-400 border-orange-400/30">
                      {withdrawals.length} Records
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {withdrawalsLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse">
                          <div className="h-20 bg-slate-700/50 rounded-xl"></div>
                        </div>
                      ))}
                    </div>
                  ) : withdrawals.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ArrowDownLeft className="h-8 w-8 text-orange-400" />
                      </div>
                      <p className="text-gray-400 text-lg">No withdrawals found</p>
                      <p className="text-gray-500 text-sm mt-2">Your withdrawal history will appear here</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {withdrawals.map((withdrawal) => (
                        <div key={withdrawal.id} className="flex items-center justify-between p-6 bg-slate-800/40 rounded-xl border border-slate-700/50 hover:bg-slate-700/40 transition-all duration-300 hover:scale-[1.02] transform">
                          <div className="flex items-center gap-4">
                            <div className="p-2 bg-red-500/20 rounded-lg">
                              {getStatusIcon(withdrawal.status)}
                            </div>
                            <div>
                              <p className="text-white font-bold text-lg">{withdrawal.amount.toLocaleString()} XNRT</p>
                              <p className="text-gray-400">
                                {new Date(withdrawal.createdAt).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </div>
                          </div>
                          <div className="text-right space-y-2">
                            <Badge className={`${getStatusColor(withdrawal.status)} px-3 py-1 text-sm font-medium`}>
                              {withdrawal.status.toUpperCase()}
                            </Badge>
                            <p className="text-red-400 font-medium">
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