export const seasonalConfig = {
  enabled: true,
  previewTheme: "new-year",
  fallbackTheme: null,
  // Christmas 2026: December 1–26 inclusive, Bolivia (UTC-04:00).
  schedule: [
    { at: "2026-12-01T00:00:00-04:00", theme: "christmas" },
    { at: "2026-12-27T00:00:00-04:00", theme: "new-year" },
    { at: "2027-01-03T00:00:00-04:00", theme: null },
  ],
};

export function resolveActiveTheme(now = new Date()) {
  if (!seasonalConfig.enabled) return null;

  let activeTheme = seasonalConfig.fallbackTheme ?? null;

  for (const entry of seasonalConfig.schedule) {
    const switchAt = new Date(entry.at);

    if (Number.isNaN(switchAt.getTime())) continue;
    if (now < switchAt) break;

    activeTheme = entry.theme;
  }

  return activeTheme;
}

export function getNextSeasonalSwitch(now = new Date()) {
  if (!seasonalConfig.enabled) return null;

  for (const entry of seasonalConfig.schedule) {
    const switchAt = new Date(entry.at);

    if (!Number.isNaN(switchAt.getTime()) && switchAt > now) {
      return switchAt;
    }
  }

  return null;
}
