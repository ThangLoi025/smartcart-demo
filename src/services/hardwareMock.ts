import { HARDWARE_DELAYS } from '@/lib/constants';

export const hardwareMock = {
  simulateScannerDelay: async (): Promise<void> => {
    return new Promise((resolve) => setTimeout(resolve, HARDWARE_DELAYS.SCANNER));
  },
  
  simulateWeightScale: async (expectedWeight: number): Promise<void> => {
    return new Promise((resolve) => setTimeout(resolve, HARDWARE_DELAYS.WEIGHT_SCALE));
  },

  simulateCameraDetection: async (): Promise<{ accuracy: number; productId?: string; candidates?: string[] }> => {
    // Simulate camera processing delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    const random = Math.random();
    if (random > 0.6) {
      // 40% chance: High accuracy (> 95%)
      return { accuracy: 0.98, productId: 'p1' };
    } else if (random > 0.2) {
      // 40% chance: Medium accuracy (70-94%)
      return { accuracy: 0.85, candidates: ['p1', 'p2', 'p3'] };
    } else {
      // 20% chance: Low accuracy (< 70%)
      return { accuracy: 0.5 };
    }
  },

  playBeep: () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sine';
      oscillator.frequency.value = 1000;
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      oscillator.start();
      setTimeout(() => oscillator.stop(), 100);
    } catch (e) {
      console.warn('Audio API not supported or blocked', e);
    }
  },

  playError: () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sawtooth';
      oscillator.frequency.value = 300;
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      oscillator.start();
      setTimeout(() => oscillator.stop(), 500);
    } catch (e) {
      console.warn('Audio API not supported or blocked', e);
    }
  }
};
