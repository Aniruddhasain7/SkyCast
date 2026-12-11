/**
 * Open-Meteo Geocoding & Forecast API client.
 * All data returned comes directly from live Open-Meteo endpoints.
 */

const GEOCODING_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';
const REVERSE_GEOCODE_ENDPOINT = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

class WeatherApiError extends Error {
  constructor(message, status = null) {
    super(message);
    this.name = 'WeatherApiError';
    this.status = status;
  }
}

async function fetchJson(url, signal) {
  let response;
  try {
    response = await fetch(url, { signal });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw err;
    }
    throw new WeatherApiError(
      'Unable to reach the weather service. Please check your internet connection and try again.'
    );
  }

  if (!response.ok) {
    let detail = '';
    try {
      const errBody = await response.json();
      detail = errBody?.reason ? ` (${errBody.reason})` : '';
    } catch {
      // Ignore JSON parse errors on error bodies
    }
    throw new WeatherApiError(
      `Weather service responded with status ${response.status}${detail}.`,
      response.status
    );
  }

  return response.json();
}

/**
 * Searches cities by name via Open-Meteo Geocoding API.
 */
export async function searchCities(query, signal) {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const params = new URLSearchParams({
    name: trimmed,
    count: '8',
    language: 'en',
    format: 'json',
  });

  const data = await fetchJson(`${GEOCODING_ENDPOINT}?${params.toString()}`, signal);
  if (!Array.isArray(data?.results)) return [];

  return data.results.map((item) => ({
    id: item.id ?? `${item.latitude}_${item.longitude}`,
    name: item.name,
    country: item.country || '',
    countryCode: item.country_code || '',
    admin1: item.admin1 || '',
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone || 'auto',
    population: item.population || 0,
  }));
}

/**
 * Attempts a lightweight client reverse-geocode for browser coordinates.
 * Falls back gracefully to coordinates/timezone if offline or unavailable.
 */
export async function reverseGeocodeLocation(latitude, longitude, signal) {
  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      localityLanguage: 'en',
    });
    const data = await fetchJson(`${REVERSE_GEOCODE_ENDPOINT}?${params.toString()}`, signal);
    const cityName =
      data.city ||
      data.locality ||
      data.principalSubdivision ||
      'Current Location';

    return {
      id: `${Number(latitude).toFixed(2)}_${Number(longitude).toFixed(2)}`,
      name: cityName,
      admin1: data.principalSubdivision && data.principalSubdivision !== cityName
        ? data.principalSubdivision
        : '',
      country: data.countryName || '',
      latitude,
      longitude,
      isCurrentLocation: true,
    };
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    return {
      id: `${Number(latitude).toFixed(2)}_${Number(longitude).toFixed(2)}`,
      name: 'Current Location',
      admin1: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
      country: '',
      latitude,
      longitude,
      isCurrentLocation: true,
    };
  }
}

/**
 * Fetches live current, hourly, and 7-day daily weather from Open-Meteo Forecast API.
 */
export async function fetchWeatherForecast(location, signal) {
  if (
    !location ||
    typeof location.latitude !== 'number' ||
    typeof location.longitude !== 'number'
  ) {
    throw new WeatherApiError('Invalid coordinates provided for weather lookup.');
  }

  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'pressure_msl',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'visibility',
      'uv_index',
      'wind_speed_10m',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'apparent_temperature_max',
      'apparent_temperature_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  });

  const raw = await fetchJson(`${FORECAST_ENDPOINT}?${params.toString()}`, signal);

  if (!raw?.current || !raw?.hourly || !raw?.daily) {
    throw new WeatherApiError('Received incomplete forecast data from Open-Meteo.');
  }

  return normalizeForecastResponse(raw, location);
}

function normalizeForecastResponse(raw, location) {
  const { current, hourly, daily } = raw;

  // Match current hour prefix (e.g. "2026-12-11T11") in hourly timestamps
  const currentHourPrefix = typeof current.time === 'string' ? current.time.slice(0, 13) : '';
  const hourlyTimes = Array.isArray(hourly.time) ? hourly.time : [];
  let startHourIndex = hourlyTimes.findIndex((t) => t.startsWith(currentHourPrefix));
  if (startHourIndex < 0) startHourIndex = 0;

  const currentVisibility = hourly.visibility?.[startHourIndex] ?? null;
  const currentUvIndex =
    hourly.uv_index?.[startHourIndex] ?? daily.uv_index_max?.[0] ?? null;
  const currentPrecipProb =
    hourly.precipitation_probability?.[startHourIndex] ??
    daily.precipitation_probability_max?.[0] ??
    null;

  const hourlyForecast = [];
  const maxHours = Math.min(startHourIndex + 24, hourlyTimes.length);
  for (let i = startHourIndex; i < maxHours; i += 1) {
    hourlyForecast.push({
      time: hourlyTimes[i],
      tempC: hourly.temperature_2m?.[i] ?? null,
      feelsLikeC: hourly.apparent_temperature?.[i] ?? null,
      humidity: hourly.relative_humidity_2m?.[i] ?? null,
      precipProb: hourly.precipitation_probability?.[i] ?? null,
      precipitation: hourly.precipitation?.[i] ?? null,
      weatherCode: hourly.weather_code?.[i] ?? 0,
      visibility: hourly.visibility?.[i] ?? null,
      uvIndex: hourly.uv_index?.[i] ?? null,
      windSpeed: hourly.wind_speed_10m?.[i] ?? null,
      isDay: hourly.is_day?.[i] ?? 1,
      isNow: i === startHourIndex,
    });
  }

  const dailyTimes = Array.isArray(daily.time) ? daily.time : [];
  const dailyForecast = dailyTimes.map((date, idx) => ({
    date,
    weatherCode: daily.weather_code?.[idx] ?? 0,
    tempMaxC: daily.temperature_2m_max?.[idx] ?? null,
    tempMinC: daily.temperature_2m_min?.[idx] ?? null,
    feelsMaxC: daily.apparent_temperature_max?.[idx] ?? null,
    feelsMinC: daily.apparent_temperature_min?.[idx] ?? null,
    sunrise: daily.sunrise?.[idx] ?? null,
    sunset: daily.sunset?.[idx] ?? null,
    uvIndexMax: daily.uv_index_max?.[idx] ?? null,
    precipSum: daily.precipitation_sum?.[idx] ?? null,
    precipProbMax: daily.precipitation_probability_max?.[idx] ?? null,
    windSpeedMax: daily.wind_speed_10m_max?.[idx] ?? null,
  }));

  const timezoneCity = raw.timezone?.includes('/')
    ? raw.timezone.split('/').pop().replace(/_/g, ' ')
    : '';

  const resolvedName =
    location.name && location.name !== 'Current Location'
      ? location.name
      : timezoneCity || 'Current Location';

  return {
    location: {
      ...location,
      name: resolvedName,
      timezone: raw.timezone || 'UTC',
      timezoneAbbreviation: raw.timezone_abbreviation || '',
      elevation: raw.elevation ?? null,
    },
    current: {
      time: current.time,
      tempC: current.temperature_2m,
      feelsLikeC: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      isDay: Boolean(current.is_day),
      precipitation: current.precipitation,
      precipProb: currentPrecipProb,
      weatherCode: current.weather_code,
      cloudCover: current.cloud_cover,
      pressure: current.pressure_msl ?? current.surface_pressure ?? null,
      windSpeed: current.wind_speed_10m,
      windDirection: current.wind_direction_10m,
      windGusts: current.wind_gusts_10m,
      visibility: currentVisibility,
      uvIndex: currentUvIndex,
      todayMaxC: dailyForecast[0]?.tempMaxC ?? null,
      todayMinC: dailyForecast[0]?.tempMinC ?? null,
      sunrise: dailyForecast[0]?.sunrise ?? null,
      sunset: dailyForecast[0]?.sunset ?? null,
    },
    hourly: hourlyForecast,
    daily: dailyForecast,
    fetchedAt: Date.now(),
  };
}
