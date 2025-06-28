import React, { useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';

interface ConfettiAnimationProps {
  trigger: boolean;
  onComplete?: () => void;
  type?: 'achievement' | 'celebration' | 'success' | 'epic';
}

const ConfettiAnimation: React.FC<ConfettiAnimationProps> = ({ 
  trigger, 
  onComplete,
  type = 'achievement' 
}) => {
  const achievementConfetti = useCallback(() => {
    const colors = ['#FFD700', '#FFA500', '#FF6347', '#32CD32', '#4169E1', '#8A2BE2'];
    
    // First burst from the center
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: colors,
      gravity: 0.8,
      scalar: 1.2,
      drift: 0,
      ticks: 200,
    });

    // Secondary burst with different timing
    setTimeout(() => {
      confetti({
        particleCount: 100,
        spread: 60,
        origin: { y: 0.6 },
        colors: colors,
        gravity: 0.6,
        scalar: 0.8,
        startVelocity: 25,
        ticks: 150,
      });
    }, 200);

    // Final sparkles
    setTimeout(() => {
      confetti({
        particleCount: 50,
        spread: 40,
        origin: { y: 0.5 },
        colors: ['#FFD700', '#FFA500'],
        gravity: 0.5,
        scalar: 0.6,
        shapes: ['star'],
        ticks: 100,
      });
    }, 400);
  }, []);

  const celebrationConfetti = useCallback(() => {
    const colors = ['#FF1744', '#E91E63', '#9C27B0', '#673AB7', '#3F51B5', '#2196F3'];
    
    // Left side burst
    confetti({
      particleCount: 100,
      spread: 55,
      origin: { x: 0.2, y: 0.6 },
      colors: colors,
      gravity: 0.8,
      scalar: 1.0,
    });

    // Right side burst
    confetti({
      particleCount: 100,
      spread: 55,
      origin: { x: 0.8, y: 0.6 },
      colors: colors,
      gravity: 0.8,
      scalar: 1.0,
    });

    // Center explosion
    setTimeout(() => {
      confetti({
        particleCount: 200,
        spread: 80,
        origin: { y: 0.6 },
        colors: colors,
        gravity: 0.9,
        scalar: 1.3,
        startVelocity: 30,
      });
    }, 300);
  }, []);

  const successConfetti = useCallback(() => {
    const colors = ['#4CAF50', '#8BC34A', '#CDDC39', '#FFEB3B'];
    
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
      colors: colors,
      gravity: 0.7,
      scalar: 1.1,
      drift: 0.1,
    });

    setTimeout(() => {
      confetti({
        particleCount: 80,
        spread: 50,
        origin: { y: 0.5 },
        colors: colors,
        gravity: 0.5,
        scalar: 0.8,
      });
    }, 250);
  }, []);

  const epicConfetti = useCallback(() => {
    const colors = ['#FFD700', '#FF6B35', '#F7931E', '#FFE66D', '#06FFA5', '#4ECDC4'];
    
    // Multiple bursts in sequence
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        confetti({
          particleCount: 150,
          spread: 90,
          origin: { 
            x: Math.random() * 0.6 + 0.2, 
            y: Math.random() * 0.4 + 0.3 
          },
          colors: colors,
          gravity: 0.6 + (i * 0.1),
          scalar: 1.5 - (i * 0.1),
          startVelocity: 35 - (i * 3),
          ticks: 300,
        });
      }, i * 150);
    }

    // Final firework-style burst
    setTimeout(() => {
      confetti({
        particleCount: 300,
        spread: 100,
        origin: { y: 0.3 },
        colors: colors,
        gravity: 1.2,
        scalar: 2.0,
        startVelocity: 45,
        shapes: ['star', 'circle'],
        ticks: 400,
      });
    }, 800);
  }, []);

  const triggerConfetti = useCallback(() => {
    switch (type) {
      case 'achievement':
        achievementConfetti();
        break;
      case 'celebration':
        celebrationConfetti();
        break;
      case 'success':
        successConfetti();
        break;
      case 'epic':
        epicConfetti();
        break;
      default:
        achievementConfetti();
    }

    // Call onComplete after animation finishes
    if (onComplete) {
      const delay = type === 'epic' ? 1200 : 600;
      setTimeout(onComplete, delay);
    }
  }, [type, achievementConfetti, celebrationConfetti, successConfetti, epicConfetti, onComplete]);

  useEffect(() => {
    if (trigger) {
      triggerConfetti();
    }
  }, [trigger, triggerConfetti]);

  return null; // This component doesn't render anything visible
};

export default ConfettiAnimation;

// Utility functions for direct use
export const triggerAchievementConfetti = () => {
  const colors = ['#FFD700', '#FFA500', '#FF6347', '#32CD32', '#4169E1', '#8A2BE2'];
  
  confetti({
    particleCount: 150,
    spread: 70,
    origin: { y: 0.6 },
    colors: colors,
    gravity: 0.8,
    scalar: 1.2,
  });

  setTimeout(() => {
    confetti({
      particleCount: 100,
      spread: 60,
      origin: { y: 0.6 },
      colors: colors,
      gravity: 0.6,
      scalar: 0.8,
      startVelocity: 25,
    });
  }, 200);
};

export const triggerEpicConfetti = () => {
  const colors = ['#FFD700', '#FF6B35', '#F7931E', '#FFE66D', '#06FFA5', '#4ECDC4'];
  
  for (let i = 0; i < 3; i++) {
    setTimeout(() => {
      confetti({
        particleCount: 200,
        spread: 90,
        origin: { y: 0.4 },
        colors: colors,
        gravity: 0.8,
        scalar: 1.8,
        startVelocity: 40,
        shapes: ['star', 'circle'],
      });
    }, i * 300);
  }
};