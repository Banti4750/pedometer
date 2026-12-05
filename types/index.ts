export interface DailyRecord {
  date: string; // YYYY-MM-DD, local time
  steps: number;
  distance: number; // km
  calories: number; // kcal
}

export interface Settings {
  dailyGoal: number; // steps
  weight: number; // kg
  strideLength: number; // meters
}

export const DEFAULT_SETTINGS: Settings = {
  dailyGoal: 8000,
  weight: 75,
  strideLength: 0.7,
};

export type TrackerStatus =
  | "loading"
  | "tracking"
  | "unavailable"
  | "permission-denied";
