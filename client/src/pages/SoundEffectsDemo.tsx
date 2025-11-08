import React, { useState } from 'react';
import { useSoundContext } from '../hooks/useSoundContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SoundEffectsSettings } from '../components/SoundEffects';
import {
  Volume2,
  VolumeX,
  Play,
  Award,
  CheckCircle,
  XCircle,
  Bell,
  MousePointer,
  Coins,
  Zap,
  Gift,
  Pickaxe,
  TrendingUp,
  CheckSquare,
  Users,
  LogIn,
  LogOut,
  Headphones,
  Settings,
  TestTube,
  Speaker
} from 'lucide-react';

const SoundEffectsDemo = () => {
  const { playSound, enabled, volume } = useSoundContext();
  const [activeDemo, setActiveDemo] = useState<string | null>(null);

  const soundEffects = [
    {
      id: 'achievement',
      name: 'Achievement Unlocked',
      description: 'Plays when user unlocks a new achievement or milestone',
      icon: Award,
      color: 'from-purple-500 to-pink-500',
      bgColor: 'from-purple-50 to-pink-50',
      darkBgColor: 'from-purple-900/20 to-pink-900/20',
    },
    {
      id: 'success',
      name: 'Success Action',
      description: 'Confirms successful completion of actions like saving or submitting',
      icon: CheckCircle,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'from-green-50 to-emerald-50',
      darkBgColor: 'from-green-900/20 to-emerald-900/20',
    },
    {
      id: 'error',
      name: 'Error Alert',
      description: 'Alerts users to errors or failed operations',
      icon: XCircle,
      color: 'from-red-500 to-rose-500',
      bgColor: 'from-red-50 to-rose-50',
      darkBgColor: 'from-red-900/20 to-rose-900/20',
    },
    {
      id: 'notification',
      name: 'Notification',
      description: 'General notification sound for system messages',
      icon: Bell,
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'from-blue-50 to-cyan-50',
      darkBgColor: 'from-blue-900/20 to-cyan-900/20',
    },
    {
      id: 'click',
      name: 'Button Click',
      description: 'Quick feedback for button presses and general clicks',
      icon: MousePointer,
      color: 'from-gray-500 to-slate-500',
      bgColor: 'from-gray-50 to-slate-50',
      darkBgColor: 'from-gray-900/20 to-slate-900/20',
    },
    {
      id: 'hover',
      name: 'Hover Sound',
      description: 'Subtle sound for hover interactions',
      icon: MousePointer,
      color: 'from-indigo-500 to-blue-500',
      bgColor: 'from-indigo-50 to-blue-50',
      darkBgColor: 'from-indigo-900/20 to-blue-900/20',
    },
  ];

  const gamificationSounds = [
    {
      id: 'coin',
      name: 'Coin Collection',
      description: 'XNRT tokens earned or collected',
      icon: Coins,
      color: 'from-yellow-500 to-amber-500',
      bgColor: 'from-yellow-50 to-amber-50',
      darkBgColor: 'from-yellow-900/20 to-amber-900/20',
    },
    {
      id: 'levelUp',
      name: 'Level Up',
      description: 'User advances to new tier or level',
      icon: Zap,
      color: 'from-orange-500 to-red-500',
      bgColor: 'from-orange-50 to-red-50',
      darkBgColor: 'from-orange-900/20 to-red-900/20',
    },
    {
      id: 'reward',
      name: 'Reward Claimed',
      description: 'General reward collection sound',
      icon: Gift,
      color: 'from-pink-500 to-rose-500',
      bgColor: 'from-pink-50 to-rose-50',
      darkBgColor: 'from-pink-900/20 to-rose-900/20',
    },
    {
      id: 'mining',
      name: 'Mining Session',
      description: 'Mining activities and mining rewards',
      icon: Pickaxe,
      color: 'from-stone-500 to-gray-500',
      bgColor: 'from-stone-50 to-gray-50',
      darkBgColor: 'from-stone-900/20 to-gray-900/20',
    },
    {
      id: 'staking',
      name: 'Staking Action',
      description: 'Staking operations and stake management',
      icon: TrendingUp,
      color: 'from-green-500 to-teal-500',
      bgColor: 'from-green-50 to-teal-50',
      darkBgColor: 'from-green-900/20 to-teal-900/20',
    },
    {
      id: 'task',
      name: 'Task Completion',
      description: 'Task submissions and completions',
      icon: CheckSquare,
      color: 'from-blue-500 to-indigo-500',
      bgColor: 'from-blue-50 to-indigo-50',
      darkBgColor: 'from-blue-900/20 to-indigo-900/20',
    },
    {
      id: 'referral',
      name: 'Referral Reward',
      description: 'Referral system interactions and rewards',
      icon: Users,
      color: 'from-purple-500 to-violet-500',
      bgColor: 'from-purple-50 to-violet-50',
      darkBgColor: 'from-purple-900/20 to-violet-900/20',
    },
    {
      id: 'login',
      name: 'Login Welcome',
      description: 'User login and welcome sound',
      icon: LogIn,
      color: 'from-cyan-500 to-blue-500',
      bgColor: 'from-cyan-50 to-blue-50',
      darkBgColor: 'from-cyan-900/20 to-blue-900/20',
    },
    {
      id: 'logout',
      name: 'Logout Farewell',
      description: 'User logout confirmation',
      icon: LogOut,
      color: 'from-slate-500 to-gray-500',
      bgColor: 'from-slate-50 to-gray-50',
      darkBgColor: 'from-slate-900/20 to-gray-900/20',
    },
  ];

  const handlePlaySound = (soundId: string) => {
    setActiveDemo(soundId);
    playSound(soundId as any);
    setTimeout(() => setActiveDemo(null), 1000);
  };

  const SoundCard = ({ sound, category }: { sound: any; category: string }) => (
    <Card className={`relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br ${sound.bgColor} dark:${sound.darkBgColor} group`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${sound.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
      
      <CardHeader className="relative">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-xl bg-gradient-to-br ${sound.color} shadow-lg`}>
            <sound.icon className="h-6 w-6 text-white" />
          </div>
          <div>
            <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">
              {sound.name}
            </CardTitle>
            <Badge variant="secondary" className="mt-1">
              {category}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="relative">
        <CardDescription className="text-gray-600 dark:text-gray-300 mb-4">
          {sound.description}
        </CardDescription>
        
        <Button
          onClick={() => handlePlaySound(sound.id)}
          disabled={!enabled}
          className={`w-full bg-gradient-to-r ${sound.color} hover:opacity-90 text-white font-medium py-2 shadow-md hover:shadow-lg transition-all duration-300 ${
            activeDemo === sound.id ? 'animate-pulse' : ''
          }`}
        >
          <Play className="h-4 w-4 mr-2" />
          {activeDemo === sound.id ? 'Playing...' : 'Play Sound'}
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-4 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl shadow-xl">
              <Headphones className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Sound Effects Demo
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300 mt-2">
                Test and experience all gamification sound effects
              </p>
            </div>
          </div>

          {/* Status Banner */}
          <div className={`p-4 rounded-xl border-2 ${
            enabled 
              ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-700' 
              : 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-700'
          }`}>
            <div className="flex items-center gap-3">
              {enabled ? (
                <Volume2 className="h-6 w-6 text-green-600" />
              ) : (
                <VolumeX className="h-6 w-6 text-red-600" />
              )}
              <div>
                <p className={`font-semibold ${enabled ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'}`}>
                  Sound Effects {enabled ? 'Enabled' : 'Disabled'}
                </p>
                <p className={`text-sm ${enabled ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {enabled 
                    ? `Volume: ${Math.round(volume * 100)}% - Click any sound card to test`
                    : 'Enable sound effects in settings to test sounds'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white dark:bg-slate-800 shadow-lg rounded-xl p-1">
            <TabsTrigger 
              value="overview" 
              className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white"
            >
              <TestTube className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="basic" 
              className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white"
            >
              <Speaker className="h-4 w-4" />
              Basic Sounds
            </TabsTrigger>
            <TabsTrigger 
              value="gamification" 
              className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white"
            >
              <Zap className="h-4 w-4" />
              Gamification
            </TabsTrigger>
            <TabsTrigger 
              value="settings" 
              className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white"
            >
              <Settings className="h-4 w-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-blue-50 dark:from-slate-800 dark:to-slate-700">
              <CardHeader>
                <CardTitle className="text-2xl text-blue-900 dark:text-blue-100">
                  XNRT Platform Sound Effects System
                </CardTitle>
                <CardDescription className="text-lg text-blue-700 dark:text-blue-300">
                  Enhance user experience with contextual audio feedback
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      Features
                    </h3>
                    <ul className="space-y-3">
                      <li className="flex items-center gap-3">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <span>15 unique sound effects</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <span>Gamification-specific sounds</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <span>Volume control and toggle</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <span>Persistent user preferences</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <span>Context-aware audio feedback</span>
                      </li>
                    </ul>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      Integration Points
                    </h3>
                    <ul className="space-y-3">
                      <li className="flex items-center gap-3">
                        <Award className="h-5 w-5 text-purple-500" />
                        <span>Achievement unlocks</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <Coins className="h-5 w-5 text-yellow-500" />
                        <span>XNRT token rewards</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <TrendingUp className="h-5 w-5 text-green-500" />
                        <span>Staking operations</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <Pickaxe className="h-5 w-5 text-gray-500" />
                        <span>Mining sessions</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <Users className="h-5 w-5 text-blue-500" />
                        <span>Referral activities</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="basic" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {soundEffects.map((sound) => (
                <SoundCard key={sound.id} sound={sound} category="Basic" />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="gamification" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {gamificationSounds.map((sound) => (
                <SoundCard key={sound.id} sound={sound} category="Gamification" />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <div className="max-w-md mx-auto">
              <SoundEffectsSettings />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default SoundEffectsDemo;