
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import API from "@/api";

interface Deposit {
  id: number;
  userId: number;
  walletAddress: string;
  txHash: string;
  amountUSDT: number;
  xnrtCredited: number;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  user?: {
    id: number;
    email: string;
  };
}

export default function AdminDeposits() {
  const [pendingDeposits, setPendingDeposits] = useState<Deposit[]>([]);
  const [allDeposits, setAllDeposits] = useState<Deposit[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchDeposits();
  }, []);

  const fetchDeposits = async () => {
    setLoading(true);
    try {
      const [pendingRes, allRes] = await Promise.all([
        API.get("/deposit/admin/deposits/pending"),
        API.get("/deposit/admin/deposits"),
      ]);

      setPendingDeposits(pendingRes.data.deposits);
      setAllDeposits(allRes.data.deposits);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch deposits",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (depositId: number) => {
    setActionLoading(depositId);
    try {
      await API.post("/deposit/admin/deposits/approve", { depositId });
      toast({
        title: "Success",
        description: "Deposit approved successfully",
      });
      await fetchDeposits();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to approve deposit",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (depositId: number) => {
    setActionLoading(depositId);
    try {
      await API.post("/deposit/admin/deposits/reject", { depositId });
      toast({
        title: "Success",
        description: "Deposit rejected successfully",
      });
      await fetchDeposits();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to reject deposit",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg">Loading deposits...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Deposit Management</h1>
          <p className="text-gray-600">Review and approve user deposits</p>
        </div>

        <Tabs defaultValue="pending" className="space-y-6">
          <TabsList>
            <TabsTrigger value="pending">
              Pending ({pendingDeposits.length})
            </TabsTrigger>
            <TabsTrigger value="all">All Deposits ({allDeposits.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            <div className="grid gap-4">
              {pendingDeposits.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center text-gray-500">
                    No pending deposits
                  </CardContent>
                </Card>
              ) : (
                pendingDeposits.map((deposit) => (
                  <Card key={deposit.id}>
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">
                            Deposit #{deposit.id}
                          </CardTitle>
                          <p className="text-sm text-gray-600">
                            {deposit.user?.email}
                          </p>
                        </div>
                        {getStatusBadge(deposit.status)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700">
                            Amount
                          </p>
                          <p className="text-lg">{deposit.amountUSDT} USDT</p>
                          <p className="text-sm text-gray-600">
                            → {deposit.amountUSDT * 100} XNRT
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">
                            Wallet Address
                          </p>
                          <p className="text-sm font-mono">
                            {deposit.walletAddress}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">
                            Transaction Hash
                          </p>
                          <p className="text-sm font-mono">
                            {truncateHash(deposit.txHash)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">
                            Submitted
                          </p>
                          <p className="text-sm">{formatDate(deposit.createdAt)}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleApprove(deposit.id)}
                          disabled={actionLoading === deposit.id}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          {actionLoading === deposit.id ? "Approving..." : "Approve"}
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => handleReject(deposit.id)}
                          disabled={actionLoading === deposit.id}
                        >
                          {actionLoading === deposit.id ? "Rejecting..." : "Reject"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="all">
            <div className="grid gap-4">
              {allDeposits.map((deposit) => (
                <Card key={deposit.id}>
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">
                          Deposit #{deposit.id}
                        </CardTitle>
                        <p className="text-sm text-gray-600">
                          {deposit.user?.email}
                        </p>
                      </div>
                      {getStatusBadge(deposit.status)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Amount</p>
                        <p className="text-lg">{deposit.amountUSDT} USDT</p>
                        {deposit.status === "approved" && (
                          <p className="text-sm text-green-600">
                            Credited: {deposit.xnrtCredited} XNRT
                          </p>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          Transaction Hash
                        </p>
                        <p className="text-sm font-mono">
                          {truncateHash(deposit.txHash)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Date</p>
                        <p className="text-sm">{formatDate(deposit.createdAt)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
