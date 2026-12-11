/**
 * Formatting and unit conversion utilities for live Open-Meteo data.
 */

export function convertTemp(celsius, unit = 'celsius') {
  if (celsius === null || celsius === undefined || Number.isNaN(celsius)) return null;
  if (unit === 'fahrenheit') {
    return Math.round((celsius * 9) / 5 + 32);
  }
  return Math.round(celsius);
}

export function formatTemp(celsius, unit = 'celsius', includeUnit = true) {
  const val = convertTemp(celsius, unit);
  if (val === null) return 'N/A';
  if (!includeUnit) return `${val}°`;
  return `${val}°${unit === 'fahrenheit' ? 'F' : 'C'}`;
}

export function formatWindSpeed(kmh, unit = 'celsius') {
  if (kmh === null || kmh === undefined || Number.isNaN(kmh)) return 'N/A';
  if (unit === 'fahrenheit') {
    return `${Math.round(kmh * 0.621371)} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

export function formatVisibility(meters, unit = 'celsius') {
  if (meters === null || meters === undefined || Number.isNaN(meters)) return 'N/A';
  if (unit === 'fahrenheit') {
    const miles = meters / 1609.344;
    return miles >= 10 ? `${Math.round(miles)} mi` : `${miles.toFixed(1)} mi`;
  }
  const km = meters / 1000;
  return km >= 10 ? `${Math.round(km)} km` : `${km.toFixed(1)} km`;
}

export function getVisibilityLabel(meters) {
  if (meters === null || meters === undefined || Number.isNaN(meters)) return 'Unavailable';
  const km = meters / 1000;
  if (km >= 20) return 'Crystal clear';
  if (km >= 10) return 'Clear view';
  if (km >= 4) return 'Moderate haze';
  if (km >= 1) return 'Reduced';
  return 'Dense fog';
}

export function getWindCompass(degrees) {
  if (degrees === null || degrees === undefined || Number.isNaN(degrees)) return '—';
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round((((degrees % 360) + 360) % 360) / 45) % 8;
  return directions[index];
}

export function getUvLevel(uv) {
  if (uv === null || uv === undefined || Number.isNaN(uv)) {
    return { label: 'N/A', colorClass: 'text-slate-400', barClass: 'bg-slate-500' };
  }
  if (uv < 3) {
    return { label: 'Low', colorClass: 'text-emerald-300', barClass: 'from-emerald-400 to-cyan-400' };
  }
  if (uv < 6) {
    return { label: 'Moderate', colorClass: 'text-amber-300', barClass: 'from-amber-400 to-yellow-300' };
  }
  if (uv < 8) {
    return { label: 'High', colorClass: 'text-orange-300', barClass: 'from-orange-400 to-amber-400' };
  }
  if (uv < 11) {
    return { label: 'Very High', colorClass: 'text-rose-300', barClass: 'from-rose-500 to-orange-400' };
  }
  return { label: 'Extreme', colorClass: 'text-purple-300', barClass: 'from-purple-500 to-rose-500' };
}

export function getPressureDescriptor(hpa) {
  if (hpa === null || hpa === undefined || Number.isNaN(hpa)) return 'Unavailable';
  if (hpa >= 1022) return 'High pressure';
  if (hpa <= 1005) return 'Low pressure';
  return 'Steady normal';
}

/**
 * Parses Open-Meteo local ISO timestamp strings like "2026-12-11T14:00"
 * directly without shifting to the user's browser timezone.
 */
export function parseLocalIsoParts(isoString) {
  if (!isoString || typeof isoString !== 'string') return null;
  const [datePart, timePart = '00:00'] = isoString.split('T');
  const [year, month, day] = datePart.split('-').map(Number);
  const [hour, minute] = timePart.split(':').map(Number);
  if ([year, month, day].some(Number.isNaN)) return null;
  return { year, month, day, hour: hour || 0, minute: minute || 0, datePart, timePart };
}

export function formatTimeFromIso(isoString) {
  const parts = parseLocalIsoParts(isoString);
  if (!parts) return '—';
  const period = parts.hour >= 12 ? 'PM' : 'AM';
  const hour12 = parts.hour % 12 === 0 ? 12 : parts.hour % 12;
  const mins = String(parts.minute).padStart(2, '0');
  return `${hour12}:${mins} ${period}`;
}

export function formatHourLabel(isoString) {
  const parts = parseLocalIsoParts(isoString);
  if (!parts) return '—';
  const period = parts.hour >= 12 ? 'PM' : 'AM';
  const hour12 = parts.hour % 12 === 0 ? 12 : parts.hour % 12;
  return `${hour12} ${period}`;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDateHeader(isoString) {
  const parts = parseLocalIsoParts(isoString);
  if (!parts) return '';
  const utcDate = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  const weekday = WEEKDAYS[utcDate.getUTCDay()];
  const month = MONTHS[parts.month - 1];
  return `${weekday}, ${month} ${parts.day} • ${formatTimeFromIso(isoString)}`;
}

export function formatDayName(dateString, index) {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  const parts = parseLocalIsoParts(dateString);
  if (!parts) return dateString;
  const utcDate = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  return WEEKDAYS[utcDate.getUTCDay()];
}

export function formatShortDate(dateString) {
  const parts = parseLocalIsoParts(dateString);
  if (!parts) return '';
  return `${MONTHS[parts.month - 1]} ${parts.day}`;
}

export function toMinutesFromIso(isoString) {
  const parts = parseLocalIsoParts(isoString);
  if (!parts) return 0;
  return parts.hour * 60 + parts.minute;
}
