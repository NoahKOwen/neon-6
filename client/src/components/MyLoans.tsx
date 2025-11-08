import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Calendar, DollarSign, Clock, CheckCircle, XCircle, Loader2 } from "lucide-react";

interface Loan {
  id: number;
  userId: number;
  requestedAmount: number;
  approvedAmount: number | null;
  interestRate: number;
  status: 'pending' | 'approved' | 'rejected';
  purpose: string;
  loyaltySnapshot: number;
  requestedAt: string;
  reviewedAt: string | null;
  reviewedBy: number | null;
  dueDate: string | null;
  repaidAt: string | null;
  repaidAmount: number | null;
}

interface LoanRequest {
  id: number;
  userId: number;
  requestedAmount: number;
  purpose: string;
  status: 'pending' | 'approved' | 'rejected';
  loyaltySnapshot: number;
  requestedAt: string;
  reviewedAt: string | null;
  reviewedBy: number | null;
}

export function MyLoans() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: loans = [], isLoading: loansLoading } = useQuery({
    queryKey: ['/api/loan/my-loans'],
    queryFn: () => apiRequest('/api/loan/my-loans')
  });

  const repayLoanMutation = useMutation({
    mutationFn: (loanId: number) => 
      apiRequest(`/api/loan/repay/${loanId}`, {
        method: 'POST'
      }),
    onSuccess: () => {
      toast({
        title: "Loan Repaid",
        description: "Your loan has been successfully repaid!",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/loan/my-loans'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet'] });
    },
    onError: (error: any) => {
      toast({
        title: "Repayment Failed",
        description: error.message || "Failed to repay loan. Please try again.",
        variant: "destructive",
      });
    }
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'approved':
        return <Badge variant="default"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const isOverdue = (dueDate: string | null) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  const handleRepayLoan = (loanId: number) => {
    repayLoanMutation.mutate(loanId);
  };

  if (loansLoading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>My Loans</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="ml-2">Loading your loans...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="w-5 h-5" />
          My Loans
        </CardTitle>
        <CardDescription>
          Track your loan requests and active loans
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loans.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <DollarSign className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No loans found</p>
            <p className="text-sm">Submit your first loan request to get started</p>
          </div>
        ) : (
          <div className="space-y-4">
            {loans.map((loan: Loan | LoanRequest) => (
              <div key={loan.id} className="border rounded-lg p-4 space-y-3">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">
                      {loan.requestedAmount.toLocaleString()} XNRT
                    </h4>
                    {getStatusBadge(loan.status)}
                  </div>
                  <div className="text-sm text-gray-500">
                    {format(new Date(loan.requestedAt), 'MMM dd, yyyy')}
                  </div>
                </div>

                {/* Purpose */}
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  <strong>Purpose:</strong> {loan.purpose}
                </div>

                {/* Loan Details for Approved Loans */}
                {'approvedAmount' in loan && loan.status === 'approved' && (
                  <div className="bg-green-50 dark:bg-green-950 p-3 rounded-lg">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-green-700 dark:text-green-300">Approved Amount</div>
                        <div className="font-semibold">{(loan.approvedAmount || 0).toLocaleString()} XNRT</div>
                      </div>
                      <div>
                        <div className="text-green-700 dark:text-green-300">Interest Rate</div>
                        <div className="font-semibold">{loan.interestRate}%</div>
                      </div>
                      <div>
                        <div className="text-green-700 dark:text-green-300">Due Date</div>
                        <div className={`font-semibold ${isOverdue(loan.dueDate) ? 'text-red-600' : ''}`}>
                          {loan.dueDate ? format(new Date(loan.dueDate), 'MMM dd, yyyy') : 'N/A'}
                        </div>
                      </div>
                      <div>
                        <div className="text-green-700 dark:text-green-300">Total Due</div>
                        <div className="font-semibold">
                          {Math.floor((loan.approvedAmount || 0) * (1 + loan.interestRate / 100)).toLocaleString()} XNRT
                        </div>
                      </div>
                    </div>

                    {/* Repayment Status */}
                    {loan.repaidAt ? (
                      <div className="mt-3 p-2 bg-blue-100 dark:bg-blue-900 rounded text-sm">
                        <CheckCircle className="w-4 h-4 inline mr-2 text-blue-600" />
                        Repaid on {format(new Date(loan.repaidAt), 'MMM dd, yyyy')} 
                        ({(loan.repaidAmount || 0).toLocaleString()} XNRT)
                      </div>
                    ) : (
                      <div className="mt-3 flex items-center justify-between">
                        <div className={`text-sm ${isOverdue(loan.dueDate) ? 'text-red-600' : 'text-gray-600'}`}>
                          {isOverdue(loan.dueDate) ? (
                            <>
                              <XCircle className="w-4 h-4 inline mr-1" />
                              Overdue
                            </>
                          ) : (
                            <>
                              <Calendar className="w-4 h-4 inline mr-1" />
                              Repayment pending
                            </>
                          )}
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleRepayLoan(loan.id)}
                          disabled={repayLoanMutation.isPending}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          {repayLoanMutation.isPending ? (
                            <>
                              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                              Repaying...
                            </>
                          ) : (
                            'Repay Loan'
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {/* Rejection Reason */}
                {loan.status === 'rejected' && (
                  <div className="bg-red-50 dark:bg-red-950 p-3 rounded-lg">
                    <div className="text-red-700 dark:text-red-300 text-sm">
                      <XCircle className="w-4 h-4 inline mr-2" />
                      Loan request was rejected
                      {loan.reviewedAt && (
                        <span className="block mt-1">
                          Reviewed on {format(new Date(loan.reviewedAt), 'MMM dd, yyyy')}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Loyalty Score Snapshot */}
                <div className="text-xs text-gray-500">
                  XP at time of request: {loan.loyaltySnapshot}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}