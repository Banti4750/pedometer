import { DailyRecord, DEFAULT_SETTINGS, Settings } from "../types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    calculateCalories,
    calculateDistanceKm,
    getLastDateKeys,
} from "./metrics";

const SETTINGS_KEY = "pedometer:settings:v1";
const RECORDS_KEY = "pedometer:records:v1";
const MAX_RECORDS = 90;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

type RecordMap = Record<string, DailyRecord>;

// ---------- validation helpers ----------

const isNum = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

function sanitizeSettings(raw: unknown): Settings {
  const base = { ...DEFAULT_SETTINGS };
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Record<string, unknown>;
  return {
    dailyGoal: isNum(r.dailyGoal)
      ? clamp(Math.round(r.dailyGoal), 1000, 100000)
      : base.dailyGoal,
    weight: isNum(r.weight) ? clamp(r.weight, 20, 300) : base.weight,
    strideLength: isNum(r.strideLength)
      ? clamp(r.strideLength, 0.3, 1.5)
      : base.strideLength,
  };
}

function sanitizeRecord(raw: unknown): DailyRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.date !== "string" || !DATE_RE.test(r.date)) return null;
  if (!isNum(r.steps) || r.steps < 0) return null;
  return {
    date: r.date,
    steps: Math.floor(r.steps),
    distance: isNum(r.distance) && r.distance >= 0 ? r.distance : 0,
    calories: isNum(r.calories) && r.calories >= 0 ? r.calories : 0,
  };
}

// ---------- write serialization ----------

let writeQueue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task, task);
  writeQueue = run.catch(() => undefined);
  return run;
}

// ---------- internal reads ----------

/** Throws on I/O failure; returns {} if the stored data is corrupt. */
async function readRecordsStrict(): Promise<RecordMap> {
  const json = await AsyncStorage.getItem(RECORDS_KEY);
  if (!json) return {};
  try {
    const parsed: unknown = JSON.parse(json);
    if (!parsed || typeof parsed !== "object") return {};
    const out: RecordMap = {};
    for (const [key, value] of Object.entries(
      parsed as Record<string, unknown>,
    )) {
      const rec = sanitizeRecord(value);
      if (rec && rec.date === key) out[key] = rec;
    }
    return out;
  } catch (e) {
    console.warn("[storage] Corrupt records data, ignoring it", e);
    return {};
  }
}

// ---------- settings ----------

export async function loadSettings(): Promise<Settings> {
  try {
    const json = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!json) return { ...DEFAULT_SETTINGS };
    return sanitizeSettings(JSON.parse(json));
  } catch (e) {
    console.warn("[storage] Failed to load settings, using defaults", e);
    return { ...DEFAULT_SETTINGS };
  }
}

/** Returns the sanitized settings that were actually saved. */
export function saveSettings(settings: Settings): Promise<Settings> {
  return enqueue(async () => {
    const clean = sanitizeSettings(settings);
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(clean));
    return clean;
  });
}

// ---------- records ----------

export async function loadRecords(): Promise<RecordMap> {
  try {
    return await readRecordsStrict();
  } catch (e) {
    console.warn("[storage] Failed to load records", e);
    return {};
  }
}

export async function getRecord(date: string): Promise<DailyRecord | null> {
  const records = await loadRecords();
  return records[date] ?? null;
}

/**
 * Create or update the record for `date`. Distance and calories are derived
 * from the given settings at write time.
 */
export function saveDailySteps(
  date: string,
  steps: number,
  settings: Settings,
): Promise<DailyRecord> {
  return enqueue(async () => {
    if (!DATE_RE.test(date)) throw new Error(`Invalid date key: ${date}`);
    if (!isNum(steps) || steps < 0)
      throw new Error(`Invalid step count: ${steps}`);

    const whole = Math.floor(steps);
    const record: DailyRecord = {
      date,
      steps: whole,
      distance: Number(
        calculateDistanceKm(whole, settings.strideLength).toFixed(2),
      ),
      calories: Math.round(
        calculateCalories(whole, settings.weight, settings.strideLength),
      ),
    };

    const records = await readRecordsStrict(); // throws on I/O error: abort, don't overwrite
    records[date] = record;

    const keys = Object.keys(records).sort();
    for (const old of keys.slice(0, Math.max(0, keys.length - MAX_RECORDS))) {
      delete records[old];
    }

    await AsyncStorage.setItem(RECORDS_KEY, JSON.stringify(records));
    return record;
  });
}

/**
 * Last `days` days, oldest first. Days with no stored record are returned
 * as zero-step entries so charts always have a full range.
 */
export async function getRecentRecords(days = 7): Promise<DailyRecord[]> {
  const records = await loadRecords();
  return getLastDateKeys(days).map(
    (date) => records[date] ?? { date, steps: 0, distance: 0, calories: 0 },
  );
}

// ---------- reset ----------

export function resetAllData(): Promise<void> {
  return enqueue(async () => {
    await AsyncStorage.multiRemove([SETTINGS_KEY, RECORDS_KEY]);
  });
}
