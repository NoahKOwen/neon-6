import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Diamond, Star, Gift } from 'lucide-react';
import ConfettiAnimation, { 
  triggerAchievementConfetti, 
  triggerEpicConfetti 
} from '@/components/ConfettiAnimation';

export default function ConfettiDemo() {
  const [confettiType, setConfettiType] = useState<'achievement' | 'epic' | 'celebration' | 'success'>('achievement');
  const [triggerConfetti, setTriggerConfetti] = useState(false);

  const handleTriggerConfetti = (type: 'achievement' | 'epic' | 'celebration' | 'success') => {
    setConfettiType(type);
    setTriggerConfetti(true);
    setTimeout(() => setTriggerConfetti(false), 100);
  };

  const handleDirectConfetti = (type: 'achievement' | 'epic') => {
    if (type === 'achievement') {
      triggerAchievementConfetti();
    } else {
      triggerEpicConfetti();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            🎉 Confetti Animation Demo
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Test different confetti animations for achievement unlocks
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Component-based Confetti */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                Component-based Confetti
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={() => handleTriggerConfetti('achievement')}
                  className="bg-yellow-500 hover:bg-yellow-600"
                >
                  <Star className="h-4 w-4 mr-2" />
                  Achievement
                </Button>
                <Button
                  onClick={() => handleTriggerConfetti('epic')}
                  className="bg-purple-500 hover:bg-purple-600"
                >
                  <Diamond className="h-4 w-4 mr-2" />
                  Epic
                </Button>
                <Button
                  onClick={() => handleTriggerConfetti('celebration')}
                  className="bg-pink-500 hover:bg-pink-600"
                >
                  <Gift className="h-4 w-4 mr-2" />
                  Celebration
                </Button>
                <Button
                  onClick={() => handleTriggerConfetti('success')}
                  className="bg-green-500 hover:bg-green-600"
                >
                  ✅ Success
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Direct Function Calls */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5 text-blue-500" />
                Direct Function Calls
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3">
                <Button
                  onClick={() => handleDirectConfetti('achievement')}
                  variant="outline"
                  className="border-yellow-300 text-yellow-700 hover:bg-yellow-50"
                >
                  <Trophy className="h-4 w-4 mr-2" />
                  triggerAchievementConfetti()
                </Button>
                <Button
                  onClick={() => handleDirectConfetti('epic')}
                  variant="outline"
                  className="border-purple-300 text-purple-700 hover:bg-purple-50"
                >
                  <Diamond className="h-4 w-4 mr-2" />
                  triggerEpicConfetti()
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Animation Types Info */}
        <Card>
          <CardHeader>
            <CardTitle>Animation Types</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold text-yellow-600 mb-2">Achievement</h3>
                <p className="text-sm text-gray-600">
                  Standard confetti for regular achievement unlocks. Golden colors with moderate animation.
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold text-purple-600 mb-2">Epic</h3>
                <p className="text-sm text-gray-600">
                  Spectacular confetti for rare achievements. Multiple bursts with stars and vibrant colors.
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold text-pink-600 mb-2">Celebration</h3>
                <p className="text-sm text-gray-600">
                  Side-to-side bursts for major milestones. Colorful and festive animation.
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold text-green-600 mb-2">Success</h3>
                <p className="text-sm text-gray-600">
                  Simple green confetti for successful actions like staking or claiming.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Usage Examples */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Integration Examples</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Achievement Claims</h4>
                <pre className="bg-gray-100 dark:bg-gray-800 p-3 rounded-md text-sm overflow-x-auto">
{`// In onSuccess callback
const isEpic = achievement.badgeColor === 'mythic' || reward >= 5000;
if (isEpic) {
  triggerEpicConfetti();
} else {
  triggerAchievementConfetti();
}`}
                </pre>
              </div>
              <div>
                <h4 className="font-medium mb-2">Component Usage</h4>
                <pre className="bg-gray-100 dark:bg-gray-800 p-3 rounded-md text-sm overflow-x-auto">
{`<ConfettiAnimation 
  trigger={showConfetti} 
  type="achievement"
  onComplete={() => setShowConfetti(false)}
/>`}
                </pre>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Hidden ConfettiAnimation component */}
        <ConfettiAnimation 
          trigger={triggerConfetti} 
          type={confettiType}
          onComplete={() => setTriggerConfetti(false)}
        />
      </div>
    </div>
  );
}