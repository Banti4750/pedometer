import { requireNativeModule } from "expo";
import { PermissionsAndroid, Platform } from "react-native";

interface NativeStepSensor {
  isAvailable(): boolean;
  getTotalSteps(): Promise<number>;
}

let native: NativeStepSensor | null = null;
try {
  native = requireNativeModule<NativeStepSensor>("StepSensor");
} catch {
  native = null; // e.g. running in Expo Go
}

/** False in Expo Go or any build that doesn't include the module. */
export function isNativeLoaded(): boolean {
  return native !== null;
}

export function isSensorAvailable(): boolean {
  try {
    return native?.isAvailable() ?? false;
  } catch {
    return false;
  }
}

export async function hasPermission(): Promise<boolean> {
  if (Platform.OS !== "android") return false;
  if (Platform.Version < 29) return true; // permission only exists on Android 10+
  return PermissionsAndroid.check(
    PermissionsAndroid.PERMISSIONS.ACTIVITY_RECOGNITION,
  );
}

export async function requestPermission(): Promise<boolean> {
  if (Platform.OS !== "android") return false;
  if (Platform.Version < 29) return true;
  const result = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.ACTIVITY_RECOGNITION,
  );
  return result === PermissionsAndroid.RESULTS.GRANTED;
}

/** Cumulative steps since the last device boot. Throws if it can't be read. */
export async function readTotalSteps(): Promise<number> {
  if (!native) throw new Error("Step sensor module is not loaded");
  return native.getTotalSteps();
}
