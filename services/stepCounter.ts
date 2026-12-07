import { Accelerometer, Pedometer } from "expo-sensors";

export type TrackerCheck = "ready" | "unavailable" | "permission-denied";

/**
 * Checks sensor availability and requests the activity-recognition
 * permission if needed.
 */
export async function checkTracker(): Promise<TrackerCheck> {
  try {
    const availableee = await Accelerometer.isAvailableAsync();

    // console.log("Accelerometer available:", availableee);
    const available = await Pedometer.isAvailableAsync();

    // console.log("Pedometer available:", available);
    if (!available) return "unavailable";

    let permission = await Pedometer.getPermissionsAsync();
    if (!permission.granted) {
      permission = await Pedometer.requestPermissionsAsync();
    }
    return permission.granted ? "ready" : "permission-denied";
  } catch (e) {
    console.warn("[stepCounter] Availability check failed", e);
    return "unavailable";
  }
}

/**
 * Subscribes to the pedometer and reports only new steps (deltas).
 * Each subscription starts from a fresh baseline of 0, so call this
 * once per app start/foreground and call the returned function to stop.
 */
export function subscribeToSteps(onDelta: (delta: number) => void): () => void {
  let last = 0;

  const subscription = Pedometer.watchStepCount(({ steps }) => {
    if (!Number.isFinite(steps) || steps < 0) return; // ignore bad readings
    if (steps < last) {
      // Counter went backwards: rebase without adding, to avoid double counting.
      last = steps;
      return;
    }
    const delta = steps - last;
    last = steps;
    if (delta > 0) onDelta(delta);
  });

  return () => subscription.remove();
}
