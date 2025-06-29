import React, { createContext, useContext, useState, useEffect } from 'react';
import { soundManager, SoundEffect } from '../components/SoundEffects';

interface SoundContextType {
  enabled: boolean;
  volume: number;
  setEnabled: (enabled: boolean) => void;
  setVolume: (volume: number) => void;
  playSound: (effect: SoundEffect) => void;
}

const SoundContext = createContext<SoundContextType | undefined>(undefined);

export const SoundProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [enabled, setEnabledState] = useState(() => {
    const saved = localStorage.getItem('soundEffectsEnabled');
    return saved ? JSON.parse(saved) : true;
  });

  const [volume, setVolumeState] = useState(() => {
    const saved = localStorage.getItem('soundEffectsVolume');
    return saved ? parseFloat(saved) : 0.5;
  });

  useEffect(() => {
    soundManager.setEnabled(enabled);
    localStorage.setItem('soundEffectsEnabled', JSON.stringify(enabled));
  }, [enabled]);

  useEffect(() => {
    soundManager.setVolume(volume);
    localStorage.setItem('soundEffectsVolume', volume.toString());
  }, [volume]);

  const setEnabled = (newEnabled: boolean) => {
    setEnabledState(newEnabled);
  };

  const setVolume = (newVolume: number) => {
    setVolumeState(Math.max(0, Math.min(1, newVolume)));
  };

  const playSound = (effect: SoundEffect) => {
    if (enabled) {
      soundManager.play(effect);
    }
  };

  return (
    <SoundContext.Provider value={{
      enabled,
      volume,
      setEnabled,
      setVolume,
      playSound,
    }}>
      {children}
    </SoundContext.Provider>
  );
};

export const useSoundContext = () => {
  const context = useContext(SoundContext);
  if (context === undefined) {
    throw new Error('useSoundContext must be used within a SoundProvider');
  }
  return context;
};