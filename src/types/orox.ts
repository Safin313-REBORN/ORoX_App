export type RobotMood =
  | 'idle'
  | 'happy'
  | 'purr'
  | 'love'
  | 'sleepy'
  | 'dizzy'
  | 'grumpy'
  | 'wink'
  | 'surprised'
  | 'cool'
  | 'talk';

export type DisplayMode = 'face' | 'clock' | 'weather';
export type ClockStyle = 'minimal' | 'mono' | 'split';
export type SoundPack = 'soft' | 'retro' | 'quiet';
export type ConnectionMode = 'online' | 'offline';

export interface SpeakMessage {
  id: string;
  text: string;
  timestampLabel: string;
  createdAt: number;
  starred: boolean;
}

export interface RoutineItem {
  id: string;
  title: string;
  scheduleLabel: string;
  timeHHMM: string;
  enabled: boolean;
  mood: RobotMood;
  lastTriggeredDate?: string;
}

export interface ReactionSetting {
  face: RobotMood;
  sensitivity: number;
}

export interface DeviceSettingsPayload {
  displayMode?: DisplayMode;
  eyeColor?: string;
  brightness?: number;
  clockStyle?: ClockStyle;
  is24Hour?: boolean;
  connectionMode?: ConnectionMode;
  deviceName?: string;
  wifiNetwork?: string;
}

export interface DeviceStatus {
  connected: boolean;
  transport: 'simulated' | 'bluetooth';
  deviceId: string;
  deviceName: string;
  /* Sample hardware telemetry for simulation mode */
  batteryPercent: number;
  batteryHoursRemaining: number;
  firmwareVersion: string;
  availableFirmware: string | null;
  updatingFirmware: boolean;
  restarting: boolean;
  mood: RobotMood;
  displayMode: DisplayMode;
  speaking: boolean;
  lastError: string | null;
}

export interface DeviceService {
  connect(deviceId?: string): Promise<void>;
  disconnect(): Promise<void>;
  setMood(mood: RobotMood): Promise<void>;
  speak(
    text: string,
    options?: {
      voiceTone?: number;
      pitch?: number;
      volume?: number;
      onBoundary?: () => void;
    }
  ): Promise<void>;
  setDisplayMode(mode: DisplayMode): Promise<void>;
  setSettings(patch: DeviceSettingsPayload): Promise<void>;
  getStatus(): DeviceStatus;
  onStatus(listener: (status: DeviceStatus) => void): () => void;
  simulateFirmwareUpdate?: () => Promise<void>;
  restart?: () => Promise<void>;
  factoryReset?: () => Promise<void>;
}
