export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Oldest first, ending with the day of `from`. */
export function getLastDateKeys(
  days: number,
  from: Date = new Date(),
): string[] {
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    keys.push(
      getLocalDateKey(
        new Date(from.getFullYear(), from.getMonth(), from.getDate() - i),
      ),
    );
  }
  return keys;
}

export function msUntilMidnight(now: Date = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next.getTime() - now.getTime();
}

export function calculateDistanceKm(
  steps: number,
  strideLengthM: number,
): number {
  return (steps * strideLengthM) / 1000;
}

const NET_KCAL_PER_KG_PER_KM = 0.5;

export function calculateCalories(
  steps: number,
  weightKg: number,
  strideLengthM: number,
): number {
  return (
    calculateDistanceKm(steps, strideLengthM) *
    weightKg *
    NET_KCAL_PER_KG_PER_KM
  );
}
