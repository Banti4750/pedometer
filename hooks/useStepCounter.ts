import {
    calculateCalories,
    calculateDistanceKm,
    getLocalDateKey,
    msUntilMidnight,
} from "../services/metrics";
import { checkTracker, subscribeToSteps } from "../services/stepCounter";
import {
    getRecord,
    loadSettings,
    resetAllData,
    saveDailySteps,
    saveSettings,
} from "../services/storage";
import { DEFAULT_SETTINGS, Settings, TrackerStatus } from "../types";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState, Linking } from "react-native";

const PERSIST_INTERVAL_MS = 5000;
const MIDNIGHT_PADDING_MS = 500;

export function useStepCounter() {
  const [status, setStatus] = useState<TrackerStatus>("loading");
  const [settings, setSettings] = useState<Settings>({ ...DEFAULT_SETTINGS });
  const [today, setToday] = useState<string>(() => getLocalDateKey());
  const [steps, setSteps] = useState(0);

  // Refs hold the live values used by callbacks and timers.
  const settingsRef = useRef<Settings>({ ...DEFAULT_SETTINGS });
  const dateRef = useRef<string>(today);
  const stepsRef = useRef(0);
  const dirtyRef = useRef(false);
  const persistTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unsubRef = useRef<(() => void) | null>(null);
  const startTokenRef = useRef(0);

  // ---------- persistence ----------

  const clearPersistTimer = useCallback(() => {
    if (persistTimerRef.current) {
      clearTimeout(persistTimerRef.current);
      persistTimerRef.current = null;
    }
  }, []);

  const flush = useCallback(async () => {
    clearPersistTimer();
    if (!dirtyRef.current) return;
    dirtyRef.current = false;
    try {
      await saveDailySteps(
        dateRef.current,
        stepsRef.current,
        settingsRef.current,
      );
    } catch (e) {
      console.warn("[useStepCounter] Failed to save steps, will retry", e);
      dirtyRef.current = true;
    }
  }, [clearPersistTimer]);

  const schedulePersist = useCallback(() => {
    dirtyRef.current = true;
    if (persistTimerRef.current) return;
    persistTimerRef.current = setTimeout(() => {
      persistTimerRef.current = null;
      void flush();
    }, PERSIST_INTERVAL_MS);
  }, [flush]);

  // ---------- date rollover ----------

  const rollover = useCallback(
    (newDate: string) => {
      // Save the finished day using its own values before switching.
      const oldDate = dateRef.current;
      const oldSteps = stepsRef.current;
      clearPersistTimer();
      if (dirtyRef.current) {
        dirtyRef.current = false;
        saveDailySteps(oldDate, oldSteps, settingsRef.current).catch((e: any) =>
          console.warn("[useStepCounter] Failed to save previous day", e),
        );
      }
      dateRef.current = newDate;
      stepsRef.current = 0;
      setToday(newDate);
      setSteps(0);
    },
    [clearPersistTimer],
  );

  const checkDate = useCallback(() => {
    const now = getLocalDateKey();
    if (now !== dateRef.current) rollover(now);
  }, [rollover]);

  // ---------- pedometer ----------

  const onDelta = useCallback(
    (delta: number) => {
      checkDate();
      stepsRef.current += delta;
      setSteps(stepsRef.current);
      schedulePersist();
    },
    [checkDate, schedulePersist],
  );

  const stopTracking = useCallback(() => {
    unsubRef.current?.();
    unsubRef.current = null;
  }, []);

  /** Checks availability and permission, then subscribes. */
  const startTracking = useCallback(async () => {
    const token = ++startTokenRef.current;
    stopTracking();
    const check = await checkTracker();
    if (token !== startTokenRef.current) return; // superseded or unmounted
    if (check !== "ready") {
      setStatus(check);
      return;
    }
    unsubRef.current = subscribeToSteps(onDelta);
    setStatus("tracking");
  }, [onDelta, stopTracking]);

  // ---------- initial load ----------

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const date = getLocalDateKey();
      const [loadedSettings, record] = await Promise.all([
        loadSettings(),
        getRecord(date),
      ]);
      if (cancelled) return;

      settingsRef.current = loadedSettings;
      setSettings(loadedSettings);
      dateRef.current = date;
      setToday(date);
      stepsRef.current = record?.steps ?? 0;
      setSteps(stepsRef.current);

      await startTracking();
    })();

    return () => {
      cancelled = true;
      startTokenRef.current++; // invalidate any pending startTracking
      stopTracking();
      void flush();
    };
  }, [startTracking, stopTracking, flush]);

  // ---------- app lifecycle ----------

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        checkDate();
        // Fresh subscription (baseline 0) in case the OS dropped the old one.
        if (unsubRef.current) {
          stopTracking();
          unsubRef.current = subscribeToSteps(onDelta);
        }
      } else {
        void flush();
      }
    });
    return () => sub.remove();
  }, [checkDate, flush, onDelta, stopTracking]);

  // ---------- midnight timer ----------

  useEffect(() => {
    const id = setTimeout(checkDate, msUntilMidnight() + MIDNIGHT_PADDING_MS);
    return () => clearTimeout(id);
  }, [today, checkDate]);

  // ---------- actions ----------

  const updateSettings = useCallback(
    async (partial: Partial<Settings>) => {
      const saved = await saveSettings({ ...settingsRef.current, ...partial });
      settingsRef.current = saved;
      setSettings(saved);
      if (stepsRef.current > 0) schedulePersist(); // refresh stored distance/calories
      return saved;
    },
    [schedulePersist],
  );

  const resetData = useCallback(async () => {
    clearPersistTimer();
    dirtyRef.current = false;
    await resetAllData();
    settingsRef.current = { ...DEFAULT_SETTINGS };
    setSettings({ ...DEFAULT_SETTINGS });
    const date = getLocalDateKey();
    dateRef.current = date;
    stepsRef.current = 0;
    setToday(date);
    setSteps(0);
  }, [clearPersistTimer]);

  const retry = useCallback(() => {
    setStatus("loading");
    return startTracking();
  }, [startTracking]);

  const openSystemSettings = useCallback(() => Linking.openSettings(), []);

  // ---------- derived values ----------

  const derived = useMemo(() => {
    const distance = calculateDistanceKm(steps, settings.strideLength);
    const calories = calculateCalories(
      steps,
      settings.weight,
      settings.strideLength,
    );
    const ratio = settings.dailyGoal > 0 ? steps / settings.dailyGoal : 0;
    return {
      distance,
      calories,
      percent: Math.round(ratio * 100),
      progress: Math.min(1, ratio),
      remaining: Math.max(0, settings.dailyGoal - steps),
    };
  }, [steps, settings]);

  return {
    status,
    today,
    steps,
    settings,
    ...derived,
    updateSettings,
    resetData,
    retry,
    openSystemSettings,
  };
}

export type StepCounterState = ReturnType<typeof useStepCounter>;
