import React from "react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Coins, 
  TrendingUp, 
  Shield, 
  Clock, 
  ArrowRight,
  Zap,
  Trophy,
  Target
} from "lucide-react";

export default function StartStaking() {
  const features = [
    {
      icon: <TrendingUp className="h-6 w-6" />,
      title: "High Returns",
      description: "Earn up to 899% ROI with our Mythic tier staking plans"
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: "Secure & Safe",
      description: "Your XNRT tokens are protected with advanced security measures"
    },
    {
      icon: <Clock className="h-6 w-6" />,
      title: "Flexible Duration",
      description: "Choose from 7-day to 365-day staking periods"
    },
    {
      icon: <Zap className="h-6 w-6" />,
      title: "Instant Rewards",
      description: "Watch your rewards grow daily with real-time tracking"
    }
  ];

  const steps = [
    {
      number: "1",
      title: "Choose Your Plan",
      description: "Select from 11 different staking tiers based on your investment goals"
    },
    {
      number: "2",
      title: "Stake Your XNRT",
      description: "Enter the amount you want to stake within the tier limits"
    },
    {
      number: "3",
      title: "Earn Rewards",
      description: "Sit back and watch your XNRT grow with daily compounding"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600 mb-4">
            Start Your Staking Journey
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Maximize your XNRT holdings with our innovative staking platform. 
            Earn passive income with industry-leading returns.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {features.map((feature, index) => (
            <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="p-3 bg-gradient-to-br from-purple-500/10 to-blue-500/10 rounded-xl w-fit mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* How It Works */}
        <Card className="border-0 shadow-xl mb-12 overflow-hidden">
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-1">
            <CardHeader className="bg-white rounded-t-xl">
              <CardTitle className="text-2xl flex items-center gap-2">
                <Target className="h-6 w-6 text-purple-600" />
                How Staking Works
              </CardTitle>
              <CardDescription>
                Get started in three simple steps
              </CardDescription>
            </CardHeader>
          </div>
          <CardContent className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {steps.map((step, index) => (
                <div key={index} className="relative">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                      {step.number}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-lg mb-2">{step.title}</h4>
                      <p className="text-gray-600 text-sm">{step.description}</p>
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-6 left-[60px] w-full h-0.5 bg-gradient-to-r from-purple-200 to-transparent" />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <Card className="border-0 shadow-xl bg-gradient-to-br from-purple-600 to-blue-600 text-white">
          <CardContent className="p-8 text-center">
            <Trophy className="h-12 w-12 mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-4">Ready to Start Earning?</h2>
            <p className="text-lg mb-6 opacity-90">
              Join thousands of users who are already earning passive income with XNRT staking
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/staking-plans">
                <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100">
                  <Coins className="mr-2 h-5 w-5" />
                  View Staking Plans
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/stake">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                  Start Staking Now
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}