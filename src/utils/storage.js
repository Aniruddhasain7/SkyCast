/**
 * LocalStorage persistence helpers for recent cities, temperature unit, and active location.
 */

const KEYS = {
  RECENT_CITIES: 'skycast_recent_cities_v1',
  UNIT: 'skycast_unit_v1',
  LAST_CITY: 'skycast_last_city_v1',
};

const MAX_RECENT = 8;

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function buildLocationKey(loc) {
  if (!loc) return '';
  return `${Number(loc.latitude).toFixed(2)}_${Number(loc.longitude).toFixed(2)}`;
}

export function loadRecentCities() {
  if (typeof window === 'undefined') return [];
  const parsed = safeParse(window.localStorage.getItem(KEYS.RECENT_CITIES), []);
  return Array.isArray(parsed) ? parsed : [];
}

export function saveRecentCity(city) {
  if (typeof window === 'undefined' || !city) return [];
  const existing = loadRecentCities();
  const key = buildLocationKey(city);
  const normalized = {
    id: city.id || key,
    name: city.name,
    country: city.country || '',
    admin1: city.admin1 || '',
    latitude: Number(city.latitude),
    longitude: Number(city.longitude),
    isCurrentLocation: Boolean(city.isCurrentLocation),
    savedAt: Date.now(),
  };

  const filtered = existing.filter((item) => buildLocationKey(item) !== key);
  const updated = [normalized, ...filtered].slice(0, MAX_RECENT);

  try {
    window.localStorage.setItem(KEYS.RECENT_CITIES, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function removeRecentCity(cityKey) {
  if (typeof window === 'undefined') return [];
  const existing = loadRecentCities();
  const updated = existing.filter((item) => buildLocationKey(item) !== cityKey);
  try {
    window.localStorage.setItem(KEYS.RECENT_CITIES, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
  return updated;
}

export function clearRecentCities() {
  if (typeof window === 'undefined') return [];
  try {
    window.localStorage.removeItem(KEYS.RECENT_CITIES);
  } catch {
    // Ignore storage errors
  }
  return [];
}

export function loadUnitPreference() {
  if (typeof window === 'undefined') return 'celsius';
  const stored = window.localStorage.getItem(KEYS.UNIT);
  return stored === 'fahrenheit' ? 'fahrenheit' : 'celsius';
}

export function saveUnitPreference(unit) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.UNIT, unit);
  } catch {
    // Ignore storage errors
  }
}

export function loadLastCity() {
  if (typeof window === 'undefined') return null;
  const parsed = safeParse(window.localStorage.getItem(KEYS.LAST_CITY), null);
  if (!parsed || typeof parsed.latitude !== 'number' || typeof parsed.longitude !== 'number') {
    return null;
  }
  return parsed;
}

export function saveLastCity(city) {
  if (typeof window === 'undefined') return;
  try {
    if (!city) {
      window.localStorage.removeItem(KEYS.LAST_CITY);
    } else {
      window.localStorage.setItem(KEYS.LAST_CITY, JSON.stringify(city));
    }
  } catch {
    // Ignore storage errors
  }
}
