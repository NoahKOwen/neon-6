
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { createDeposit, getUserDeposits } from "../services/depositService";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, DollarSign, Wallet, Hash } from "lucide-react";
import DepositAddress from "../components/DepositAddress";

export default function Deposit() {
  const [walletAddress, setWalletAddress] = useState("");
  const [txHash, setTxHash] = useState("");
  const [amountUSDT, setAmountUSDT] = useState("");
  
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Fetch user deposits
  const { data: deposits = [], isLoading: depositsLoading } = useQuery({
    queryKey: ["user-deposits"],
    queryFn: getUserDeposits,
  });

  // Create deposit mutation
  const createDepositMutation = useMutation({
    mutationFn: createDeposit,
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Deposit submitted successfully! Awaiting admin approval.",
      });
      // Reset form
      setWalletAddress("");
      setTxHash("");
      setAmountUSDT("");
      // Refetch deposits
      queryClient.invalidateQueries({ queryKey: ["user-deposits"] });
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to submit deposit",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress || !txHash || !amountUSDT) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    const amount = parseFloat(amountUSDT);
    if (amount <= 0) {
      toast({
        title: "Error",
        description: "Amount must be greater than 0",
        variant: "destructive",
      });
      return;
    }

    createDepositMutation.mutate({
      walletAddress,
      txHash,
      amountUSDT: amount,
    });
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "warning",
      approved: "success",
      rejected: "destructive",
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || "secondary"}>
        {status.toUpperCase()}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const truncateHash = (hash: string) => {
    return `${hash.slice(0, 8)}...${hash.slice(-8)}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/dashboard")}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Make Deposit</h1>
          <p className="text-gray-600">Convert USDT to XNRT tokens (1 USDT = 100 XNRT)</p>
        </div>

        {/* Deposit Instructions */}
        <div className="mb-6">
          <DepositAddress />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Deposit Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <DollarSign className="h-5 w-5 mr-2" />
                New Deposit
              </CardTitle>
              <CardDescription>
                Submit your USDT transaction details for XNRT conversion
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="walletAddress" className="flex items-center">
                    <Wallet className="h-4 w-4 mr-2" />
                    Wallet Address
                  </Label>
                  <Input
                    id="walletAddress"
                    type="text"
                    placeholder="Enter your wallet address"
                    value={walletAddress}
                    onChange={(e) => setWalletAddress(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="txHash" className="flex items-center">
                    <Hash className="h-4 w-4 mr-2" />
                    Transaction Hash
                  </Label>
                  <Input
                    id="txHash"
                    type="text"
                    placeholder="Enter transaction hash"
                    value={txHash}
                    onChange={(e) => setTxHash(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amountUSDT">USDT Amount</Label>
                  <Input
                    id="amountUSDT"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Enter USDT amount"
                    value={amountUSDT}
                    onChange={(e) => setAmountUSDT(e.target.value)}
                    required
                  />
                  {amountUSDT && (
                    <p className="text-sm text-muted-foreground">
                      You will receive: {(parseFloat(amountUSDT) * 100).toFixed(0)} XNRT
                    </p>
                  )}
                </div>

                <Separator />

                <Button
                  type="submit"
                  className="w-full"
                  disabled={createDepositMutation.isPending}
                >
                  {createDepositMutation.isPending ? "Submitting..." : "Submit Deposit"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Deposit History */}
          <Card>
            <CardHeader>
              <CardTitle>Deposit History</CardTitle>
              <CardDescription>Your recent deposit transactions</CardDescription>
            </CardHeader>
            <CardContent>
              {depositsLoading ? (
                <div className="text-center py-4">Loading...</div>
              ) : deposits.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No deposits found
                </div>
              ) : (
                <div className="space-y-4">
                  {deposits.map((deposit) => (
                    <div
                      key={deposit.id}
                      className="border rounded-lg p-4 space-y-2"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">${deposit.amountUSDT} USDT</p>
                          <p className="text-sm text-muted-foreground">
                            {formatDate(deposit.createdAt)}
                          </p>
                        </div>
                        <div className="text-right">
                          {getStatusBadge(deposit.status)}
                          {deposit.status === "approved" && (
                            <p className="text-sm text-green-600 font-medium mt-1">
                              +{deposit.xnrtCredited} XNRT
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        <p>Wallet: {deposit.walletAddress}</p>
                        <p>TX: {truncateHash(deposit.txHash)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
