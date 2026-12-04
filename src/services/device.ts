import type {
  DeviceService,
  DeviceSettingsPayload,
  DeviceStatus,
  DisplayMode,
  RobotMood,
} from '../types/orox';

interface WebBluetoothDeviceHandle {
  name?: string;
  gatt?: {
    connected: boolean;
    connect: () => Promise<unknown>;
    disconnect: () => void;
  };
}

interface WebBluetoothApi {
  requestDevice: (options: {
    filters?: Array<{ namePrefix?: string }>;
    optionalServices?: string[];
  }) => Promise<WebBluetoothDeviceHandle>;
}

/**
 * SimulatedRobot: default implementation used when no physical ORoX hardware is paired.
 * Battery, firmware, and telemetry values are sample data.
 */
export class SimulatedRobot implements DeviceService {
  private status: DeviceStatus = {
    connected: true,
    transport: 'simulated',
    deviceId: 'ORoX-3F2A',
    deviceName: 'ORoX-3F2A',
    batteryPercent: 84, // Sample hardware battery percentage
    batteryHoursRemaining: 14, // Sample remaining hours
    firmwareVersion: 'v1.4.2', // Sample installed firmware
    availableFirmware: 'v1.5.0', // Sample OTA version
    updatingFirmware: false,
    restarting: false,
    mood: 'happy',
    displayMode: 'face',
    speaking: false,
    lastError: null,
  };

  private listeners = new Set<(status: DeviceStatus) => void>();

  private emit(): void {
    const snapshot = { ...this.status };
    this.listeners.forEach((fn) => fn(snapshot));
  }

  async connect(deviceId = 'ORoX-3F2A'): Promise<void> {
    await new Promise((r) => setTimeout(r, 450));
    this.status = {
      ...this.status,
      connected: true,
      deviceId,
      lastError: null,
    };
    this.emit();
  }

  async disconnect(): Promise<void> {
    this.status = { ...this.status, connected: false };
    this.emit();
  }

  async setMood(mood: RobotMood): Promise<void> {
    this.status = { ...this.status, mood };
    this.emit();
  }

  async setDisplayMode(displayMode: DisplayMode): Promise<void> {
    this.status = { ...this.status, displayMode };
    this.emit();
  }

  async setSettings(patch: DeviceSettingsPayload): Promise<void> {
    if (patch.deviceName) {
      this.status.deviceName = patch.deviceName;
    }
    if (patch.displayMode) {
      this.status.displayMode = patch.displayMode;
    }
    this.emit();
  }

  async speak(
    text: string,
    options?: {
      voiceTone?: number;
      pitch?: number;
      volume?: number;
      onBoundary?: () => void;
    }
  ): Promise<void> {
    const cleaned = text.trim();
    if (!cleaned) return;

    const prevMood = this.status.mood === 'talk' ? 'happy' : this.status.mood;
    this.status = { ...this.status, mood: 'talk', speaking: true };
    this.emit();

    await new Promise<void>((resolve) => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(cleaned);
          utterance.pitch = options?.pitch ?? 1.0;
          utterance.rate =
            options?.voiceTone === 1 ? 0.9 : options?.voiceTone === 3 ? 1.08 : 0.98;
          utterance.volume = Math.max(0, Math.min(1, (options?.volume ?? 75) / 100));

          let finished = false;
          const finish = () => {
            if (finished) return;
            finished = true;
            resolve();
          };

          utterance.onboundary = () => options?.onBoundary?.();
          utterance.onend = finish;
          utterance.onerror = finish;

          window.speechSynthesis.speak(utterance);
          setTimeout(finish, Math.max(1600, cleaned.length * 75));
          return;
        } catch {
          // Fallback below
        }
      }
      setTimeout(resolve, Math.min(3500, Math.max(1200, cleaned.length * 65)));
    });

    this.status = { ...this.status, mood: prevMood, speaking: false };
    this.emit();
  }

  async simulateFirmwareUpdate(): Promise<void> {
    if (this.status.updatingFirmware) return;
    this.status = { ...this.status, updatingFirmware: true };
    this.emit();
    await new Promise((r) => setTimeout(r, 1800));
    this.status = {
      ...this.status,
      updatingFirmware: false,
      firmwareVersion: this.status.availableFirmware ?? 'v1.5.0',
      availableFirmware: null,
    };
    this.emit();
  }

  async restart(): Promise<void> {
    this.status = { ...this.status, restarting: true, connected: false };
    this.emit();
    await new Promise((r) => setTimeout(r, 1400));
    this.status = { ...this.status, restarting: false, connected: true, mood: 'happy' };
    this.emit();
  }

  async factoryReset(): Promise<void> {
    await new Promise((r) => setTimeout(r, 600));
    this.status = {
      ...this.status,
      deviceName: 'ORoX-3F2A',
      mood: 'idle',
      displayMode: 'face',
      connected: true,
    };
    this.emit();
  }

  getStatus(): DeviceStatus {
    return { ...this.status };
  }

  onStatus(listener: (status: DeviceStatus) => void): () => void {
    this.listeners.add(listener);
    listener({ ...this.status });
    return () => {
      this.listeners.delete(listener);
    };
  }
}

/**
 * WebBluetoothDevice: GATT adapter behind a browser feature check.
 * Ready to bind to physical ORoX BLE characteristics.
 */
export class WebBluetoothDevice implements DeviceService {
  static isSupported(): boolean {
    return typeof navigator !== 'undefined' && 'bluetooth' in navigator;
  }

  private delegate = new SimulatedRobot();
  private bleDevice: WebBluetoothDeviceHandle | null = null;

  async connect(): Promise<void> {
    if (!WebBluetoothDevice.isSupported()) {
      throw new Error('Web Bluetooth is not supported in this browser.');
    }
    const bluetooth = (navigator as unknown as { bluetooth: WebBluetoothApi }).bluetooth;
    const device = await bluetooth.requestDevice({
      filters: [{ namePrefix: 'ORoX' }],
      optionalServices: ['0000180f-0000-1000-8000-00805f9b34fb'],
    });
    this.bleDevice = device;
    if (device.gatt) {
      await device.gatt.connect();
    }
    await this.delegate.connect(device.name || 'ORoX-BLE');
  }

  async disconnect(): Promise<void> {
    if (this.bleDevice?.gatt?.connected) {
      this.bleDevice.gatt.disconnect();
    }
    await this.delegate.disconnect();
  }

  setMood(mood: RobotMood) {
    return this.delegate.setMood(mood);
  }

  speak(
    text: string,
    options?: {
      voiceTone?: number;
      pitch?: number;
      volume?: number;
      onBoundary?: () => void;
    }
  ) {
    return this.delegate.speak(text, options);
  }

  setDisplayMode(mode: DisplayMode) {
    return this.delegate.setDisplayMode(mode);
  }

  setSettings(patch: DeviceSettingsPayload) {
    return this.delegate.setSettings(patch);
  }

  simulateFirmwareUpdate() {
    return this.delegate.simulateFirmwareUpdate();
  }

  restart() {
    return this.delegate.restart();
  }

  factoryReset() {
    return this.delegate.factoryReset();
  }

  getStatus() {
    return { ...this.delegate.getStatus(), transport: 'bluetooth' as const };
  }

  onStatus(listener: (status: DeviceStatus) => void) {
    return this.delegate.onStatus((s) => listener({ ...s, transport: 'bluetooth' }));
  }
}

export const simulatedDevice = new SimulatedRobot();
export const webBluetoothDevice = new WebBluetoothDevice();

/** Active device singleton used by UI & Zustand store */
export let activeDeviceService: DeviceService = simulatedDevice;

export function useDeviceAdapter(mode: 'simulated' | 'bluetooth'): DeviceService {
  activeDeviceService =
    mode === 'bluetooth' && WebBluetoothDevice.isSupported()
      ? webBluetoothDevice
      : simulatedDevice;
  return activeDeviceService;
}
