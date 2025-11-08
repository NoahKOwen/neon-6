import { useEffect, useRef } from "react";

export interface SoundEffectsProps {
  enabled?: boolean;
  volume?: number;
}

export type SoundEffect = 
  | 'achievement'
  | 'success'
  | 'error'
  | 'notification'
  | 'click'
  | 'hover'
  | 'coin'
  | 'levelUp'
  | 'reward'
  | 'mining'
  | 'staking'
  | 'task'
  | 'referral'
  | 'login'
  | 'logout';

class SoundEffectsManager {
  private sounds: Map<SoundEffect, HTMLAudioElement> = new Map();
  private enabled: boolean = true;
  private volume: number = 0.5;

  constructor() {
    this.loadSounds();
  }

  private loadSounds() {
    const soundData: Record<SoundEffect, string> = {
      achievement: this.generateTone(800, 0.3, 'triangle'),
      success: this.generateTone(600, 0.2, 'sine'),
      error: this.generateTone(200, 0.4, 'sawtooth'),
      notification: this.generateTone(400, 0.15, 'sine'),
      click: this.generateTone(1000, 0.1, 'square'),
      hover: this.generateTone(1200, 0.05, 'sine'),
      coin: this.generateCoinSound(),
      levelUp: this.generateLevelUpSound(),
      reward: this.generateRewardSound(),
      mining: this.generateMiningSound(),
      staking: this.generateStakingSound(),
      task: this.generateTaskSound(),
      referral: this.generateReferralSound(),
      login: this.generateLoginSound(),
      logout: this.generateLogoutSound(),
    };

    Object.entries(soundData).forEach(([key, dataUrl]) => {
      const audio = new Audio(dataUrl);
      audio.volume = this.volume;
      this.sounds.set(key as SoundEffect, audio);
    });
  }

  private generateTone(frequency: number, duration: number, type: OscillatorType = 'sine'): string {
    const sampleRate = 44100;
    const samples = Math.max(1, Math.floor(sampleRate * Math.max(0.01, duration))); // Ensure minimum samples
    const dataSize = samples * 2;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    try {
      // WAV header
      const writeString = (offset: number, string: string) => {
        for (let i = 0; i < string.length; i++) {
          if (offset + i < buffer.byteLength) {
            view.setUint8(offset + i, string.charCodeAt(i));
          }
        }
      };

      writeString(0, 'RIFF');
      view.setUint32(4, 36 + dataSize, true);
      writeString(8, 'WAVE');
      writeString(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      writeString(36, 'data');
      view.setUint32(40, dataSize, true);

      // Generate audio data with bounds checking
      for (let i = 0; i < samples; i++) {
        const offset = 44 + i * 2;
        if (offset + 1 < buffer.byteLength) {
          const t = i / sampleRate;
          let sample = 0;

          switch (type) {
            case 'sine':
              sample = Math.sin(2 * Math.PI * frequency * t);
              break;
            case 'triangle':
              sample = 2 * Math.abs(2 * ((frequency * t) % 1) - 1) - 1;
              break;
            case 'square':
              sample = Math.sin(2 * Math.PI * frequency * t) > 0 ? 1 : -1;
              break;
            case 'sawtooth':
              sample = 2 * ((frequency * t) % 1) - 1;
              break;
            default:
              sample = Math.sin(2 * Math.PI * frequency * t);
          }

          // Apply envelope
          const envelope = Math.exp(-t * 3);
          sample *= envelope * 0.3; // Reduce volume

          const intSample = Math.max(-32767, Math.min(32767, Math.floor(sample * 32767)));
          view.setInt16(offset, intSample, true);
        }
      }

      const blob = new Blob([buffer], { type: 'audio/wav' });
      return URL.createObjectURL(blob);
    } catch (error) {
      console.error('Error generating tone:', error);
      // Return a silent audio file as fallback
      return this.generateSilentAudio();
    }
  }

  private generateSilentAudio(): string {
    const sampleRate = 44100;
    const samples = Math.floor(sampleRate * 0.1); // 0.1 second of silence
    const dataSize = samples * 2;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    // WAV header for silent audio
    const writeString = (offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        if (offset + i < buffer.byteLength) {
          view.setUint8(offset + i, string.charCodeAt(i));
        }
      }
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, dataSize, true);

    // Fill with silence (zeros)
    for (let i = 0; i < samples; i++) {
      const offset = 44 + i * 2;
      if (offset + 1 < buffer.byteLength) {
        view.setInt16(offset, 0, true);
      }
    }

    const blob = new Blob([buffer], { type: 'audio/wav' });
    return URL.createObjectURL(blob);
  }

  private generateCoinSound(): string {
    return this.generateComplexTone([
      { freq: 800, duration: 0.1, type: 'sine' },
      { freq: 1200, duration: 0.1, type: 'sine' }
    ]);
  }

  private generateLevelUpSound(): string {
    return this.generateComplexTone([
      { freq: 400, duration: 0.2, type: 'triangle' },
      { freq: 600, duration: 0.2, type: 'triangle' },
      { freq: 800, duration: 0.3, type: 'triangle' }
    ]);
  }

  private generateRewardSound(): string {
    return this.generateComplexTone([
      { freq: 600, duration: 0.15, type: 'sine' },
      { freq: 800, duration: 0.15, type: 'triangle' },
      { freq: 1000, duration: 0.2, type: 'sine' }
    ]);
  }

  private generateMiningSound(): string {
    return this.generateTone(300, 0.3, 'sawtooth');
  }

  private generateStakingSound(): string {
    return this.generateTone(500, 0.25, 'triangle');
  }

  private generateTaskSound(): string {
    return this.generateTone(700, 0.2, 'sine');
  }

  private generateReferralSound(): string {
    return this.generateComplexTone([
      { freq: 500, duration: 0.15, type: 'sine' },
      { freq: 750, duration: 0.15, type: 'sine' }
    ]);
  }

  private generateLoginSound(): string {
    return this.generateComplexTone([
      { freq: 400, duration: 0.1, type: 'sine' },
      { freq: 600, duration: 0.15, type: 'triangle' }
    ]);
  }

  private generateLogoutSound(): string {
    return this.generateComplexTone([
      { freq: 600, duration: 0.1, type: 'triangle' },
      { freq: 400, duration: 0.15, type: 'sine' }
    ]);
  }

  private generateComplexTone(tones: { freq: number; duration: number; type: OscillatorType }[]): string {
    try {
      const totalDuration = Math.max(0.01, tones.reduce((sum, tone) => sum + Math.max(0.01, tone.duration), 0));
      const sampleRate = 44100;
      const totalSamples = Math.max(1, Math.floor(sampleRate * totalDuration));
      const dataSize = totalSamples * 2;
      const buffer = new ArrayBuffer(44 + dataSize);
      const view = new DataView(buffer);

      // WAV header
      const writeString = (offset: number, string: string) => {
        for (let i = 0; i < string.length; i++) {
          if (offset + i < buffer.byteLength) {
            view.setUint8(offset + i, string.charCodeAt(i));
          }
        }
      };

      writeString(0, 'RIFF');
      view.setUint32(4, 36 + dataSize, true);
      writeString(8, 'WAVE');
      writeString(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      writeString(36, 'data');
      view.setUint32(40, dataSize, true);

      let sampleIndex = 0;

      tones.forEach(tone => {
        const toneSamples = Math.max(1, Math.floor(sampleRate * Math.max(0.01, tone.duration)));
        
        for (let i = 0; i < toneSamples && sampleIndex < totalSamples; i++) {
          const offset = 44 + sampleIndex * 2;
          if (offset + 1 < buffer.byteLength) {
            const t = i / sampleRate;
            let sample = 0;

            switch (tone.type) {
              case 'sine':
                sample = Math.sin(2 * Math.PI * tone.freq * t);
                break;
              case 'triangle':
                sample = 2 * Math.abs(2 * ((tone.freq * t) % 1) - 1) - 1;
                break;
              case 'square':
                sample = Math.sin(2 * Math.PI * tone.freq * t) > 0 ? 1 : -1;
                break;
              case 'sawtooth':
                sample = 2 * ((tone.freq * t) % 1) - 1;
                break;
              default:
                sample = Math.sin(2 * Math.PI * tone.freq * t);
            }

            // Apply envelope
            const envelope = Math.exp(-t * 2);
            sample *= envelope * 0.3; // Reduce volume

            const intSample = Math.max(-32767, Math.min(32767, Math.floor(sample * 32767)));
            view.setInt16(offset, intSample, true);
          }
          sampleIndex++;
        }
      });

      const blob = new Blob([buffer], { type: 'audio/wav' });
      return URL.createObjectURL(blob);
    } catch (error) {
      console.error('Error generating complex tone:', error);
      return this.generateSilentAudio();
    }
  }

  public play(effect: SoundEffect) {
    if (!this.enabled) return;

    const sound = this.sounds.get(effect);
    if (sound) {
      sound.currentTime = 0;
      sound.play().catch(e => {
        // Silently handle play errors (e.g., user interaction required)
      });
    }
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  public setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    this.sounds.forEach(sound => {
      sound.volume = this.volume;
    });
  }

  public getEnabled(): boolean {
    return this.enabled;
  }

  public getVolume(): number {
    return this.volume;
  }
}

// Global sound manager instance
export const soundManager = new SoundEffectsManager();

// React hook for sound effects
export const useSoundEffects = (props?: SoundEffectsProps) => {
  const { enabled = true, volume = 0.5 } = props || {};

  useEffect(() => {
    soundManager.setEnabled(enabled);
  }, [enabled]);

  useEffect(() => {
    soundManager.setVolume(volume);
  }, [volume]);

  return {
    playSound: (effect: SoundEffect) => soundManager.play(effect),
    setEnabled: (enabled: boolean) => soundManager.setEnabled(enabled),
    setVolume: (volume: number) => soundManager.setVolume(volume),
    enabled: soundManager.getEnabled(),
    volume: soundManager.getVolume(),
  };
};

// Component for sound effects settings
export const SoundEffectsSettings = () => {
  const { enabled, volume, setEnabled, setVolume } = useSoundEffects();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        Sound Effects
      </h3>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Enable Sound Effects
          </label>
          <button
            onClick={() => setEnabled(!enabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              enabled 
                ? 'bg-blue-600' 
                : 'bg-gray-200 dark:bg-gray-600'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Volume: {Math.round(volume * 100)}%
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer"
            disabled={!enabled}
          />
        </div>
      </div>
    </div>
  );
};

export default SoundEffectsSettings;