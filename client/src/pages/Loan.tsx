import React, { useState } from 'react';
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { LoanEligibility } from "@/components/LoanEligibility";
import { LoanRequestForm } from "@/components/LoanRequestForm";
import { MyLoans } from "@/components/MyLoans";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { DollarSign, TrendingUp, Clock, Info } from "lucide-react";

interface LoanEligibilityData {
  currentXP: number;
  eligibleAmount: number;
  hasActiveLoan: boolean;
  hasPendingRequest: boolean;
  canApply: boolean;
  requirements: Array<{
    xp: number;
    amount: number;
    unlocked: boolean;
  }>;
}

export default function Loan() {
  const [activeTab, setActiveTab] = useState("overview");

  const { data: eligibilityData, isLoading: eligibilityLoading } = useQuery({
    queryKey: ['/api/loan/eligibility'],
    queryFn: () => apiRequest('GET', '/api/loan/eligibility'),
  }) as { data: LoanEligibilityData | undefined, isLoading: boolean };

  const requirements = [
    { xp: 100, amount: 1000, unlocked: (eligibilityData?.currentXP || 0) >= 100 },
    { xp: 200, amount: 3000, unlocked: (eligibilityData?.currentXP || 0) >= 200 },
    { xp: 300, amount: 5000, unlocked: (eligibilityData?.currentXP || 0) >= 300 }
  ];

  if (eligibilityLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p>Loading loan information...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <DollarSign className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Loan Center</h1>
        </div>
        <p className="text-gray-600 dark:text-gray-400">
          Get instant loans based on your platform activity and loyalty score
        </p>
      </div>

      {/* Quick Stats */}
      {eligibilityData && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Current XP</p>
                  <p className="text-xl font-bold">{eligibilityData.currentXP}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-green-600" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Eligible Amount</p>
                  <p className="text-xl font-bold">{eligibilityData.eligibleAmount.toLocaleString()} XNRT</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Duration</p>
                  <p className="text-xl font-bold">30 Days</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-purple-600" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Interest Rate</p>
                  <p className="text-xl font-bold">5%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="eligibility">Eligibility</TabsTrigger>
          <TabsTrigger value="apply">Apply for Loan</TabsTrigger>
          <TabsTrigger value="my-loans">My Loans</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* How It Works */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="w-5 h-5" />
                  How It Works
                </CardTitle>
                <CardDescription>
                  Get instant loans based on your loyalty score
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <Badge variant="outline" className="mt-1">1</Badge>
                    <div>
                      <h4 className="font-medium">Build Your XP</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Complete tasks, stake tokens, and participate in platform activities to earn XP
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <Badge variant="outline" className="mt-1">2</Badge>
                    <div>
                      <h4 className="font-medium">Check Eligibility</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Your XP determines your loan amount: 100 XP → 1000 XNRT, 200 XP → 3000 XNRT, 300+ XP → 5000 XNRT
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <Badge variant="outline" className="mt-1">3</Badge>
                    <div>
                      <h4 className="font-medium">Apply & Get Approved</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Submit your loan request with purpose. Admin will review and approve quickly
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <Badge variant="outline" className="mt-1">4</Badge>
                    <div>
                      <h4 className="font-medium">Repay in 30 Days</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Repay the loan + 5% interest within 30 days to maintain good standing
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Loan Terms */}
            <Card>
              <CardHeader>
                <CardTitle>Loan Terms</CardTitle>
                <CardDescription>
                  Fixed terms for all loans
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
                    <h4 className="font-medium text-blue-900 dark:text-blue-100">Interest Rate</h4>
                    <p className="text-2xl font-bold text-blue-600">5%</p>
                    <p className="text-xs text-blue-700 dark:text-blue-300">Fixed rate</p>
                  </div>
                  
                  <div className="bg-green-50 dark:bg-green-950 p-3 rounded-lg">
                    <h4 className="font-medium text-green-900 dark:text-green-100">Duration</h4>
                    <p className="text-2xl font-bold text-green-600">30</p>
                    <p className="text-xs text-green-700 dark:text-green-300">Days</p>
                  </div>
                  
                  <div className="bg-purple-50 dark:bg-purple-950 p-3 rounded-lg">
                    <h4 className="font-medium text-purple-900 dark:text-purple-100">Max Loans</h4>
                    <p className="text-2xl font-bold text-purple-600">1</p>
                    <p className="text-xs text-purple-700 dark:text-purple-300">At a time</p>
                  </div>
                  
                  <div className="bg-orange-50 dark:bg-orange-950 p-3 rounded-lg">
                    <h4 className="font-medium text-orange-900 dark:text-orange-100">Processing</h4>
                    <p className="text-2xl font-bold text-orange-600">24h</p>
                    <p className="text-xs text-orange-700 dark:text-orange-300">Typical approval</p>
                  </div>
                </div>
                
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                  <h4 className="font-medium mb-2">Important Notes</h4>
                  <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• Late payments may affect future loan eligibility</li>
                    <li>• Admin approval required before disbursement</li>
                    <li>• Funds are credited to your XNRT wallet upon approval</li>
                    <li>• Repayment automatically deducted from wallet balance</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Eligibility Tab */}
        <TabsContent value="eligibility">
          {eligibilityData && (
            <LoanEligibility
              currentXP={eligibilityData.currentXP}
              eligibleAmount={eligibilityData.eligibleAmount}
              hasActiveLoan={eligibilityData.hasActiveLoan}
              hasPendingRequest={eligibilityData.hasPendingRequest}
              canApply={eligibilityData.canApply}
              requirements={requirements}
            />
          )}
        </TabsContent>

        {/* Apply Tab */}
        <TabsContent value="apply">
          {eligibilityData && (
            <LoanRequestForm
              eligibleAmount={eligibilityData.eligibleAmount}
              canApply={eligibilityData.canApply}
              onSuccess={() => setActiveTab("my-loans")}
            />
          )}
        </TabsContent>

        {/* My Loans Tab */}
        <TabsContent value="my-loans">
          <MyLoans />
        </TabsContent>
      </Tabs>
    </div>
  );
}