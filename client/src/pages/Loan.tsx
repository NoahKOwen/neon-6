
import React, { useState } from 'react';
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { LoanEligibility } from "@/components/LoanEligibility";
import { LoanRequestForm } from "@/components/LoanRequestForm";
import { MyLoans } from "@/components/MyLoans";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { DollarSign, TrendingUp, Clock, Info, Shield, Zap, CheckCircle2, Users, Award } from "lucide-react";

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
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
        <div className="container mx-auto p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="relative">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
                <div className="absolute inset-0 rounded-full bg-blue-600/20 animate-pulse"></div>
              </div>
              <p className="text-lg font-medium text-gray-700 dark:text-gray-300">Loading loan information...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
      <div className="container mx-auto p-6 max-w-7xl">
        {/* Enhanced Header with Gradient Background */}
        <div className="relative mb-8 p-8 rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-white/20 backdrop-blur-sm rounded-2xl">
                <DollarSign className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                  Loan Center
                </h1>
                <p className="text-blue-100 text-lg opacity-90">
                  Get instant loans based on your platform activity and loyalty score
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Quick Stats with Glassmorphism */}
        {eligibilityData && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="border-0 bg-gradient-to-br from-blue-500/10 to-blue-600/20 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-500/20 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Current XP</p>
                    <p className="text-2xl font-bold text-blue-600">{eligibilityData.currentXP}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 bg-gradient-to-br from-green-500/10 to-green-600/20 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-green-500/20 rounded-xl">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Eligible Amount</p>
                    <p className="text-2xl font-bold text-green-600">{eligibilityData.eligibleAmount.toLocaleString()} XNRT</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 bg-gradient-to-br from-orange-500/10 to-orange-600/20 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-orange-500/20 rounded-xl">
                    <Clock className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Duration</p>
                    <p className="text-2xl font-bold text-orange-600">30 Days</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 bg-gradient-to-br from-purple-500/10 to-purple-600/20 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-purple-500/20 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Interest Rate</p>
                    <p className="text-2xl font-bold text-purple-600">5%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Enhanced Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full grid-cols-4 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-0 p-2 rounded-2xl">
            <TabsTrigger value="overview" className="rounded-xl data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all duration-300">
              Overview
            </TabsTrigger>
            <TabsTrigger value="eligibility" className="rounded-xl data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all duration-300">
              Eligibility
            </TabsTrigger>
            <TabsTrigger value="apply" className="rounded-xl data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all duration-300">
              Apply for Loan
            </TabsTrigger>
            <TabsTrigger value="my-loans" className="rounded-xl data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all duration-300">
              My Loans
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Enhanced How It Works */}
              <Card className="border-0 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all duration-300">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-3 text-xl">
                    <div className="p-2 bg-blue-500/20 rounded-xl">
                      <Info className="w-6 h-6 text-blue-600" />
                    </div>
                    How It Works
                  </CardTitle>
                  <CardDescription className="text-base">
                    Get instant loans based on your loyalty score
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-6">
                    {[
                      {
                        step: "1",
                        title: "Build Your XP",
                        description: "Complete tasks, stake tokens, and participate in platform activities to earn XP",
                        icon: <Award className="w-5 h-5" />,
                        color: "bg-green-500"
                      },
                      {
                        step: "2", 
                        title: "Check Eligibility",
                        description: "Your XP determines your loan amount: 100 XP → 1000 XNRT, 200 XP → 3000 XNRT, 300+ XP → 5000 XNRT",
                        icon: <Shield className="w-5 h-5" />,
                        color: "bg-blue-500"
                      },
                      {
                        step: "3",
                        title: "Apply & Get Approved", 
                        description: "Submit your loan request with purpose. Admin will review and approve quickly",
                        icon: <CheckCircle2 className="w-5 h-5" />,
                        color: "bg-purple-500"
                      },
                      {
                        step: "4",
                        title: "Repay in 30 Days",
                        description: "Repay the loan + 5% interest within 30 days to maintain good standing",
                        icon: <Clock className="w-5 h-5" />,
                        color: "bg-orange-500"
                      }
                    ].map((item, index) => (
                      <div key={index} className="flex items-start gap-4 p-4 rounded-2xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 hover:shadow-md transition-all duration-300">
                        <div className={`${item.color} text-white p-3 rounded-xl flex items-center justify-center min-w-[48px]`}>
                          {item.icon}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg mb-2">{item.title}</h4>
                          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Enhanced Loan Terms */}
              <Card className="border-0 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all duration-300">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-3 text-xl">
                    <div className="p-2 bg-green-500/20 rounded-xl">
                      <Zap className="w-6 h-6 text-green-600" />
                    </div>
                    Loan Terms
                  </CardTitle>
                  <CardDescription className="text-base">
                    Fixed terms for all loans
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: "Interest Rate", value: "5%", subtext: "Fixed rate", color: "blue" },
                      { label: "Duration", value: "30", subtext: "Days", color: "green" },
                      { label: "Max Loans", value: "1", subtext: "At a time", color: "purple" },
                      { label: "Processing", value: "24h", subtext: "Typical approval", color: "orange" }
                    ].map((term, index) => (
                      <div key={index} className={`bg-gradient-to-br from-${term.color}-50 to-${term.color}-100 dark:from-${term.color}-950 dark:to-${term.color}-900 p-4 rounded-2xl border border-${term.color}-200 dark:border-${term.color}-800 hover:shadow-lg transition-all duration-300`}>
                        <h4 className={`font-semibold text-${term.color}-900 dark:text-${term.color}-100 mb-1`}>{term.label}</h4>
                        <p className={`text-3xl font-bold text-${term.color}-600 mb-1`}>{term.value}</p>
                        <p className={`text-xs text-${term.color}-700 dark:text-${term.color}-300`}>{term.subtext}</p>
                      </div>
                    ))}
                  </div>
                  
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 p-6 rounded-2xl border border-gray-200 dark:border-gray-600">
                    <h4 className="font-semibold mb-4 flex items-center gap-2">
                      <Info className="w-5 h-5 text-blue-600" />
                      Important Notes
                    </h4>
                    <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-3">
                      {[
                        "Late payments may affect future loan eligibility",
                        "Admin approval required before disbursement", 
                        "Funds are credited to your XNRT wallet upon approval",
                        "Repayment automatically deducted from wallet balance"
                      ].map((note, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                          {note}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Eligibility Tab */}
          <TabsContent value="eligibility">
            {eligibilityData && (
              <div className="max-w-4xl mx-auto">
                <LoanEligibility
                  currentXP={eligibilityData.currentXP}
                  eligibleAmount={eligibilityData.eligibleAmount}
                  hasActiveLoan={eligibilityData.hasActiveLoan}
                  hasPendingRequest={eligibilityData.hasPendingRequest}
                  canApply={eligibilityData.canApply}
                  requirements={requirements}
                />
              </div>
            )}
          </TabsContent>

          {/* Apply Tab */}
          <TabsContent value="apply">
            {eligibilityData && (
              <div className="max-w-4xl mx-auto">
                <LoanRequestForm
                  eligibleAmount={eligibilityData.eligibleAmount}
                  canApply={eligibilityData.canApply}
                  onSuccess={() => setActiveTab("my-loans")}
                />
              </div>
            )}
          </TabsContent>

          {/* My Loans Tab */}
          <TabsContent value="my-loans">
            <div className="max-w-6xl mx-auto">
              <MyLoans />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
