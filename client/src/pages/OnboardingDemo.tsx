import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Sparkles, 
  Rocket, 
  Target, 
  BookOpen, 
  Play, 
  Route,
  Zap,
  CheckCircle,
  Star,
  Trophy,
  ArrowRight,
  Users,
  Clock,
  Award,
  TrendingUp
} from "lucide-react";
import OnboardingWizard from "../components/OnboardingWizard";
import OnboardingCard from "../components/OnboardingCard";
import InteractiveTutorial from "../components/InteractiveTutorial";
import PersonalizedPaths from "../components/PersonalizedPaths";

export default function OnboardingDemo() {
  const [showOnboardingWizard, setShowOnboardingWizard] = useState(false);
  const [showInteractiveTutorial, setShowInteractiveTutorial] = useState(false);
  const [showPersonalizedPaths, setShowPersonalizedPaths] = useState(false);

  const features = [
    {
      icon: <Sparkles className="h-6 w-6" />,
      title: "Interactive Tutorials",
      description: "Video tutorials, guided tours, and hands-on learning experiences",
      color: "from-blue-500 to-cyan-500",
      action: () => setShowInteractiveTutorial(true)
    },
    {
      icon: <Route className="h-6 w-6" />,
      title: "Personalized Paths",
      description: "Tailored learning journeys based on experience level and goals",
      color: "from-purple-500 to-pink-500",
      action: () => setShowPersonalizedPaths(true)
    },
    {
      icon: <Trophy className="h-6 w-6" />,
      title: "Achievement System",
      description: "Earn badges and rewards for completing onboarding milestones",
      color: "from-yellow-500 to-orange-500",
      action: () => setShowOnboardingWizard(true)
    },
    {
      icon: <Target className="h-6 w-6" />,
      title: "Progress Tracking",
      description: "Visual progress indicators and completion analytics",
      color: "from-green-500 to-emerald-500",
      action: () => setShowOnboardingWizard(true)
    }
  ];

  const pathTypes = [
    {
      key: "beginner_path",
      name: "Beginner Journey",
      description: "Perfect for new crypto users",
      audience: "new_investor",
      icon: <BookOpen className="h-5 w-5" />,
      steps: 8,
      duration: 25,
      difficulty: 2
    },
    {
      key: "expert_path",
      name: "Expert Fast Track",
      description: "Optimized for experienced users",
      audience: "crypto_expert",
      icon: <Zap className="h-5 w-5" />,
      steps: 5,
      duration: 15,
      difficulty: 4
    },
    {
      key: "investor_path",
      name: "High-Value Investor",
      description: "Comprehensive guidance for serious investors",
      audience: "high_value",
      icon: <TrendingUp className="h-5 w-5" />,
      steps: 12,
      duration: 45,
      difficulty: 3
    }
  ];

  const tutorialTypes = [
    {
      type: "video",
      title: "Video Tutorials",
      description: "Watch interactive video content with progress tracking",
      icon: <Play className="h-5 w-5" />,
      color: "bg-red-500"
    },
    {
      type: "guided",
      title: "Guided Tours",
      description: "Step-by-step platform exploration with tooltips",
      icon: <Route className="h-5 w-5" />,
      color: "bg-blue-500"
    },
    {
      type: "interactive",
      title: "Interactive Learning",
      description: "Hands-on simulations and practical exercises",
      icon: <Zap className="h-5 w-5" />,
      color: "bg-purple-500"
    },
    {
      type: "checklist",
      title: "Task Checklists",
      description: "Completion-based learning with clear objectives",
      icon: <CheckCircle className="h-5 w-5" />,
      color: "bg-green-500"
    }
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
          Advanced Adaptive Onboarding Experience
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Experience our cutting-edge onboarding system with interactive tutorials, personalized learning paths, 
          and comprehensive progress tracking designed to accelerate user adoption.
        </p>
      </div>

      {/* Live Demo Card */}
      <Card className="mb-8 border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <Rocket className="h-8 w-8 text-blue-600" />
            Try the Complete Experience
          </CardTitle>
          <CardDescription className="text-lg">
            Launch the full onboarding wizard with all enhanced features
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <OnboardingCard />
            <div className="flex flex-col justify-center space-y-3">
              <Button
                onClick={() => setShowOnboardingWizard(true)}
                className="bg-blue-500 hover:bg-blue-600 text-white"
                size="lg"
              >
                <Star className="mr-2 h-5 w-5" />
                Launch Enhanced Onboarding
              </Button>
              <p className="text-sm text-gray-600 text-center">
                Includes 5 tabs: Current Step, Overview, Interactive, Paths, and Badges
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Feature Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {features.map((feature, index) => (
          <Card 
            key={index} 
            className="hover:shadow-lg transition-all duration-300 cursor-pointer group"
            onClick={feature.action}
          >
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl bg-gradient-to-r ${feature.color} text-white group-hover:scale-110 transition-transform`}>
                  {feature.icon}
                </div>
                <div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full group-hover:bg-blue-50 group-hover:border-blue-300">
                Explore Feature
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Separator className="my-12" />

      {/* Interactive Tutorial Types */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold text-center mb-8">Interactive Tutorial Types</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tutorialTypes.map((tutorial, index) => (
            <Card key={index} className="text-center hover:shadow-lg transition-all">
              <CardHeader>
                <div className={`p-4 rounded-full ${tutorial.color} text-white w-16 h-16 mx-auto flex items-center justify-center mb-4`}>
                  {tutorial.icon}
                </div>
                <CardTitle className="text-lg">{tutorial.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-sm">{tutorial.description}</p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-4 w-full"
                  onClick={() => setShowInteractiveTutorial(true)}
                >
                  Try Demo
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Separator className="my-12" />

      {/* Personalized Learning Paths */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold text-center mb-8">Personalized Learning Paths</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pathTypes.map((path, index) => (
            <Card key={index} className="hover:shadow-lg transition-all">
              <CardHeader>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-purple-500 text-white rounded-lg">
                    {path.icon}
                  </div>
                  <CardTitle className="text-lg">{path.name}</CardTitle>
                </div>
                <CardDescription>{path.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-500" />
                    <span>{path.duration} minutes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span>{path.steps} steps</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Difficulty:</span>
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star 
                        key={i} 
                        className={`h-4 w-4 ${i < path.difficulty ? "text-yellow-500 fill-current" : "text-gray-300"}`} 
                      />
                    ))}
                  </div>
                </div>
                
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setShowPersonalizedPaths(true)}
                >
                  Select Path
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Technical Features */}
      <Card className="bg-gradient-to-br from-gray-50 to-gray-100">
        <CardHeader>
          <CardTitle className="text-2xl text-center">Technical Implementation</CardTitle>
          <CardDescription className="text-center text-lg">
            Built with modern technologies for optimal user experience
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 mb-2">10</div>
              <div className="text-sm text-gray-600">Database Tables</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 mb-2">14</div>
              <div className="text-sm text-gray-600">Tutorial Steps</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 mb-2">5</div>
              <div className="text-sm text-gray-600">Achievement Types</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600 mb-2">6+</div>
              <div className="text-sm text-gray-600">Learning Paths</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Components */}
      <OnboardingWizard
        isOpen={showOnboardingWizard}
        onClose={() => setShowOnboardingWizard(false)}
        autoStart={false}
      />

      <InteractiveTutorial
        stepKey="profile_setup"
        isOpen={showInteractiveTutorial}
        onClose={() => setShowInteractiveTutorial(false)}
        onComplete={() => setShowInteractiveTutorial(false)}
      />

      <PersonalizedPaths
        isOpen={showPersonalizedPaths}
        onClose={() => setShowPersonalizedPaths(false)}
        onPathSelected={(pathKey) => {
          setShowPersonalizedPaths(false);
          console.log(`Selected path: ${pathKey}`);
        }}
      />
    </div>
  );
}