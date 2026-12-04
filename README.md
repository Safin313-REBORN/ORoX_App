# ORoX Companion App (Luxury PWA)

Mobile-first companion PWA for the ORoX desk robot, built with React, TypeScript, Tailwind CSS, Motion (`motion/react`), React Router, and Zustand.

## Running Locally

```bash
npm install
npm run dev
```

## Architecture & Device Abstraction

All UI components and the Zustand store communicate exclusively through the `DeviceService` interface (`src/services/device.ts`):

- `connect(deviceId?)` / `disconnect()`
- `setMood(mood)`
- `speak(text, options?)`
- `setDisplayMode(mode)`
- `setSettings(patch)`
- `onStatus(listener)`

### Swapping `SimulatedRobot` for Real Hardware

1. Define your ORoX GATT Service and Characteristic UUIDs inside `WebBluetoothDevice` in `src/services/device.ts`.
2. In `setMood`, `speak`, `setDisplayMode`, and `setSettings`, encode commands into `Uint8Array` payloads and call `characteristic.writeValueWithResponse(...)` instead of delegating to `SimulatedRobot`.
3. Subscribe to battery and status notifications using `characteristic.startNotifications()` + `characteristicvaluechanged`.
4. Switch the exported `activeDeviceService` (or call `useDeviceAdapter('bluetooth')` during pairing when `WebBluetoothDevice.isSupported()` is true).

*Note: Battery percentages, firmware versions, weather readings, and Wi-Fi scan lists in `SimulatedRobot` and `HomePage` / `DisplayPage` are sample data for simulation.*

## What Must Be Rebuilt Natively for iOS & Android Store Apps

When wrapping or rebuilding for the Apple App Store and Google Play Store (e.g., via Capacitor, React Native, or native Swift/Kotlin):

1. **Bluetooth on iOS**: Safari/WKWebView on iOS does **not** support Web Bluetooth (`navigator.bluetooth`). A native CoreBluetooth bridge (on iOS) and Android `BluetoothLeScanner` / `BluetoothGatt` bridge (with `BLUETOOTH_SCAN` & `BLUETOOTH_CONNECT` runtime permissions) must replace `WebBluetoothDevice`.
2. **Background Reminders & Routines**: Browser timers (`setInterval`) only fire while the web app is active in memory. Store apps need native local scheduled notifications (`UNUserNotificationCenter` on iOS, `WorkManager` / `AlarmManager` on Android) or syncing the schedule directly onto the ORoX robot's onboard RTC.
3. **Push Notifications & OTA Firmware**: APNs (iOS) and FCM (Android) tokens and native background BLE DFU (Device Firmware Update) transfers are required for reliable background alerts and firmware flashing.
4. **Background Audio / Speech**: Native `AVSpeechSynthesizer` / Android `TextToSpeech` or direct audio streaming over BLE/Wi-Fi should replace browser `SpeechSynthesis`.
