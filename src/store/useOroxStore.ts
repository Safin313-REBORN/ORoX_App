import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { activeDeviceService } from '../services/device';
import { playTone } from '../services/audio';
import { triggerHaptic } from '../services/haptics';
import type {
  ClockStyle,
  ConnectionMode,
  DeviceStatus,
  DisplayMode,
  ReactionSetting,
  RobotMood,
  RoutineItem,
  SoundPack,
  SpeakMessage,
} from '../types/orox';

const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Ignore storage quota or private-mode errors
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore
    }
  },
};

export interface ToastNotice {
  id: string;
  message: string;
  tone?: 'gold' | 'error';
}

interface OroxState {
  onboardingComplete: boolean;
  demoMode: boolean;
  deviceName: string;
  wifiNetwork: string;
  connectionMode: ConnectionMode;
  reduceMotionOverride: boolean;
  topBarMode: 'auto' | 'split' | 'right';

  deviceStatus: DeviceStatus;
  activeToast: ToastNotice | null;
  speechBoundaryPulse: number;

  // Speak
  savedPhrases: string[];
  speakHistory: SpeakMessage[];
  voiceTone: number;
  voicePitch: number;
  voiceVolume: number;

  // Moods & Reactions
  reactions: {
    touch: ReactionSetting;
    shake: ReactionSetting;
    movement: ReactionSetting;
  };
  sleepMinutes: 1 | 5 | 10;
  wakeOnTouch: boolean;

  // Display
  displayMode: DisplayMode;
  eyeColor: string;
  brightness: number;
  clockStyle: ClockStyle;
  is24Hour: boolean;

  // Routines & Focus
  activeDays: boolean[];
  routines: RoutineItem[];
  focusPresetMinutes: 15 | 25 | 45;

  // Sound & Vibration
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  soundVolume: number;
  soundPack: SoundPack;
  quietHoursEnabled: boolean;
  vibrationStrength: number;

  // Account & Privacy
  accountName: string;
  accountEmail: string;
  analyticsEnabled: boolean;
  cloudSyncEnabled: boolean;

  // Actions
  completeOnboarding: (payload?: {
    deviceName?: string;
    wifiNetwork?: string;
    connectionMode?: ConnectionMode;
    demo?: boolean;
  }) => void;
  setDeviceStatus: (status: DeviceStatus) => void;
  showToast: (message: string, tone?: 'gold' | 'error') => void;
  clearToast: () => void;
  pulseSpeechBoundary: () => void;
  triggerTapFeedback: (kind?: 'tick' | 'success') => void;

  setMood: (mood: RobotMood, feedback?: 'tap' | 'hold' | 'none') => Promise<void>;
  speakText: (text: string) => Promise<void>;
  toggleStarMessage: (id: string) => void;
  clearHistory: () => void;
  setVoiceParams: (
    patch: Partial<Pick<OroxState, 'voiceTone' | 'voicePitch' | 'voiceVolume'>>
  ) => void;

  setReaction: (key: 'touch' | 'shake' | 'movement', patch: Partial<ReactionSetting>) => void;
  setSleepMinutes: (min: 1 | 5 | 10) => void;
  setWakeOnTouch: (val: boolean) => void;

  setDisplayConfig: (
    patch: Partial<
      Pick<OroxState, 'displayMode' | 'eyeColor' | 'brightness' | 'clockStyle' | 'is24Hour'>
    >
  ) => void;

  toggleDay: (index: number) => void;
  addRoutine: (item: Omit<RoutineItem, 'id'>) => void;
  updateRoutine: (id: string, patch: Partial<RoutineItem>) => void;
  toggleRoutine: (id: string) => void;
  deleteRoutine: (id: string) => void;
  setFocusPresetMinutes: (min: 15 | 25 | 45) => void;

  setSoundConfig: (
    patch: Partial<
      Pick<
        OroxState,
        | 'soundEnabled'
        | 'hapticsEnabled'
        | 'soundVolume'
        | 'soundPack'
        | 'quietHoursEnabled'
        | 'vibrationStrength'
      >
    >
  ) => void;
  testSoundOrHaptic: (type: 'tick' | 'purr' | 'buzz') => void;

  setConnectionMode: (mode: ConnectionMode) => void;
  setWifiNetwork: (ssid: string) => void;
  setAccountName: (name: string) => void;
  setTopBarMode: (mode: 'auto' | 'split' | 'right') => void;
  setReduceMotionOverride: (val: boolean) => void;
  setPrivacyToggle: (key: 'analyticsEnabled' | 'cloudSyncEnabled', val: boolean) => void;

  runFirmwareUpdate: () => Promise<void>;
  restartDevice: () => Promise<void>;
  factoryResetAll: () => Promise<void>;
  deleteAccountLocal: () => void;
}

const DEFAULT_HISTORY: SpeakMessage[] = [
  {
    id: 'm1',
    text: 'Meeting starts in five minutes.',
    timestampLabel: 'Today · 09:42',
    createdAt: Date.now() - 3600_000,
    starred: true,
  },
  {
    id: 'm2',
    text: 'Stepping away for espresso.',
    timestampLabel: 'Today · 08:15',
    createdAt: Date.now() - 7200_000,
    starred: false,
  },
  {
    id: 'm3',
    text: 'Studio is in focus mode until noon.',
    timestampLabel: 'Yesterday · 16:30',
    createdAt: Date.now() - 86400_000,
    starred: true,
  },
  {
    id: 'm4',
    text: 'Good night, powering down.',
    timestampLabel: 'Yesterday · 21:04',
    createdAt: Date.now() - 90000_000,
    starred: false,
  },
];

const DEFAULT_ROUTINES: RoutineItem[] = [
  {
    id: 'r1',
    title: 'Drink water',
    scheduleLabel: 'Every 2 hours',
    timeHHMM: '11:00',
    enabled: true,
    mood: 'happy',
  },
  {
    id: 'r2',
    title: 'Stretch break',
    scheduleLabel: '3:00 PM',
    timeHHMM: '15:00',
    enabled: true,
    mood: 'purr',
  },
  {
    id: 'r3',
    title: 'Focus session',
    scheduleLabel: '25 min',
    timeHHMM: '16:30',
    enabled: false,
    mood: 'cool',
  },
];

export const useOroxStore = create<OroxState>()(
  persist(
    (set, get) => ({
      onboardingComplete: false,
      demoMode: false,
      deviceName: 'ORoX-3F2A',
      wifiNetwork: 'Studio-5G',
      connectionMode: 'online',
      reduceMotionOverride: false,
      topBarMode: 'auto',

      deviceStatus: activeDeviceService.getStatus(),
      activeToast: null,
      speechBoundaryPulse: 0,

      savedPhrases: ['Be right back.', 'Coffee break?', 'On a call.'],
      speakHistory: DEFAULT_HISTORY,
      voiceTone: 2,
      voicePitch: 1.0,
      voiceVolume: 75,

      reactions: {
        touch: { face: 'purr', sensitivity: 75 },
        shake: { face: 'dizzy', sensitivity: 50 },
        movement: { face: 'surprised', sensitivity: 65 },
      },
      sleepMinutes: 5,
      wakeOnTouch: true,

      displayMode: 'face',
      eyeColor: '#F6EFD9',
      brightness: 80,
      clockStyle: 'minimal',
      is24Hour: true,

      activeDays: [true, true, true, true, true, false, false],
      routines: DEFAULT_ROUTINES,
      focusPresetMinutes: 25,

      soundEnabled: false,
      hapticsEnabled: true,
      soundVolume: 72,
      soundPack: 'soft',
      quietHoursEnabled: true,
      vibrationStrength: 60,

      accountName: 'Alex Mercer',
      accountEmail: 'alex.mercer@studio.co',
      analyticsEnabled: false,
      cloudSyncEnabled: true,

      completeOnboarding: (payload) => {
        set({
          onboardingComplete: true,
          demoMode: Boolean(payload?.demo),
          deviceName: payload?.deviceName || get().deviceName,
          wifiNetwork: payload?.wifiNetwork || get().wifiNetwork,
          connectionMode: payload?.connectionMode || get().connectionMode,
        });
        void activeDeviceService.setSettings({
          deviceName: payload?.deviceName,
          wifiNetwork: payload?.wifiNetwork,
          connectionMode: payload?.connectionMode,
        });
      },

      setDeviceStatus: (deviceStatus) => set({ deviceStatus }),

      showToast: (message, tone = 'gold') => {
        const id = String(Date.now());
        set({ activeToast: { id, message, tone } });
        setTimeout(() => {
          if (get().activeToast?.id === id) {
            set({ activeToast: null });
          }
        }, 3200);
      },

      clearToast: () => set({ activeToast: null }),

      pulseSpeechBoundary: () =>
        set((s) => ({ speechBoundaryPulse: s.speechBoundaryPulse + 1 })),

      triggerTapFeedback: (kind = 'tick') => {
        const s = get();
        if (kind === 'success') {
          playTone('success', {
            enabled: s.soundEnabled,
            volume: s.soundVolume,
            pack: s.soundPack,
            quietHours: s.quietHoursEnabled,
          });
          triggerHaptic('double', {
            enabled: s.hapticsEnabled,
            strength: s.vibrationStrength,
          });
        } else {
          playTone('tick', {
            enabled: s.soundEnabled,
            volume: s.soundVolume,
            pack: s.soundPack,
            quietHours: s.quietHoursEnabled,
          });
          triggerHaptic('tick', {
            enabled: s.hapticsEnabled,
            strength: s.vibrationStrength,
          });
        }
      },

      setMood: async (mood, feedback = 'tap') => {
        const s = get();
        await activeDeviceService.setMood(mood);
        if (feedback === 'tap') {
          playTone('chirp', {
            enabled: s.soundEnabled,
            volume: s.soundVolume,
            pack: s.soundPack,
            quietHours: s.quietHoursEnabled,
          });
          triggerHaptic('short', {
            enabled: s.hapticsEnabled,
            strength: s.vibrationStrength,
          });
        } else if (feedback === 'hold') {
          playTone('purr', {
            enabled: s.soundEnabled,
            volume: s.soundVolume,
            pack: s.soundPack,
            quietHours: s.quietHoursEnabled,
          });
          triggerHaptic('long', {
            enabled: s.hapticsEnabled,
            strength: s.vibrationStrength,
          });
        }
      },

      speakText: async (text) => {
        const cleaned = text.trim();
        if (!cleaned) return;
        const s = get();
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const entry: SpeakMessage = {
          id: String(Date.now()),
          text: cleaned,
          timestampLabel: `Today · ${hh}:${mm}`,
          createdAt: Date.now(),
          starred: false,
        };
        set({ speakHistory: [entry, ...s.speakHistory] });
        triggerHaptic('short', {
          enabled: s.hapticsEnabled,
          strength: s.vibrationStrength,
        });
        await activeDeviceService.speak(cleaned, {
          voiceTone: s.voiceTone,
          pitch: s.voicePitch,
          volume: s.voiceVolume,
          onBoundary: () => get().pulseSpeechBoundary(),
        });
      },

      toggleStarMessage: (id) =>
        set((s) => ({
          speakHistory: s.speakHistory.map((m) =>
            m.id === id ? { ...m, starred: !m.starred } : m
          ),
        })),

      clearHistory: () =>
        set((s) => ({ speakHistory: s.speakHistory.filter((m) => m.starred) })),

      setVoiceParams: (patch) => set(patch),

      setReaction: (key, patch) =>
        set((s) => ({
          reactions: { ...s.reactions, [key]: { ...s.reactions[key], ...patch } },
        })),

      setSleepMinutes: (sleepMinutes) => set({ sleepMinutes }),
      setWakeOnTouch: (wakeOnTouch) => set({ wakeOnTouch }),

      setDisplayConfig: (patch) => {
        set(patch);
        if (patch.displayMode) {
          void activeDeviceService.setDisplayMode(patch.displayMode);
        }
        void activeDeviceService.setSettings(patch);
      },

      toggleDay: (index) =>
        set((s) => ({
          activeDays: s.activeDays.map((v, i) => (i === index ? !v : v)),
        })),

      addRoutine: (item) =>
        set((s) => ({
          routines: [...s.routines, { ...item, id: 'r-' + Date.now() }],
        })),

      updateRoutine: (id, patch) =>
        set((s) => ({
          routines: s.routines.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        })),

      toggleRoutine: (id) =>
        set((s) => ({
          routines: s.routines.map((r) =>
            r.id === id ? { ...r, enabled: !r.enabled } : r
          ),
        })),

      deleteRoutine: (id) =>
        set((s) => ({
          routines: s.routines.filter((r) => r.id !== id),
        })),

      setFocusPresetMinutes: (focusPresetMinutes) => set({ focusPresetMinutes }),

      setSoundConfig: (patch) => set(patch),

      testSoundOrHaptic: (type) => {
        const s = get();
        playTone(type, {
          enabled: true,
          volume: s.soundVolume,
          pack: s.soundPack,
          quietHours: false,
        });
        triggerHaptic(type, {
          enabled: s.hapticsEnabled,
          strength: s.vibrationStrength,
        });
      },

      setConnectionMode: (connectionMode) => {
        set({ connectionMode });
        void activeDeviceService.setSettings({ connectionMode });
      },

      setWifiNetwork: (wifiNetwork) => {
        set({ wifiNetwork });
        void activeDeviceService.setSettings({ wifiNetwork });
      },

      setAccountName: (accountName) => {
        const trimmed = accountName.trim() || 'Alex Mercer';
        set({ accountName: trimmed });
        get().showToast(`Signed in as ${trimmed}`);
      },

      setTopBarMode: (topBarMode) => set({ topBarMode }),

      setReduceMotionOverride: (reduceMotionOverride) => set({ reduceMotionOverride }),

      setPrivacyToggle: (key, val) => set({ [key]: val } as Partial<OroxState>),

      runFirmwareUpdate: async () => {
        await activeDeviceService.simulateFirmwareUpdate?.();
        get().showToast('Firmware updated to v1.5.0');
      },

      restartDevice: async () => {
        await activeDeviceService.restart?.();
        get().showToast('ORoX restarted');
      },

      factoryResetAll: async () => {
        await activeDeviceService.factoryReset?.();
        safeStorage.removeItem('orox-companion-storage');
        set({
          onboardingComplete: false,
          demoMode: false,
          deviceName: 'ORoX-3F2A',
          wifiNetwork: 'Studio-5G',
          connectionMode: 'online',
          speakHistory: DEFAULT_HISTORY,
          routines: DEFAULT_ROUTINES,
          displayMode: 'face',
          eyeColor: '#F6EFD9',
          brightness: 80,
        });
      },

      deleteAccountLocal: () => {
        safeStorage.removeItem('orox-companion-storage');
        set({
          onboardingComplete: false,
          speakHistory: [],
          routines: [],
        });
      },
    }),
    {
      name: 'orox-companion-storage',
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => {
        const {
          activeToast: _t,
          deviceStatus: _d,
          speechBoundaryPulse: _p,
          ...rest
        } = state;
        return rest;
      },
    }
  )
);
