import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import WeatherBackground from './components/WeatherBackground';
import HeaderBar from './components/HeaderBar';
import RecentCities from './components/RecentCities';
import CurrentWeatherCard from './components/CurrentWeatherCard';
import MetricsGrid from './components/MetricsGrid';
import SunCycleCard from './components/SunCycleCard';
import HourlyForecast from './components/HourlyForecast';
import SevenDayForecast from './components/SevenDayForecast';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from './components/DashboardStates';
import {
  fetchWeatherForecast,
  reverseGeocodeLocation,
} from './services/weatherApi';
import {
  clearRecentCities,
  loadLastCity,
  loadRecentCities,
  loadUnitPreference,
  removeRecentCity,
  saveLastCity,
  saveRecentCity,
  saveUnitPreference,
} from './utils/storage';

export function App() {
  const [unit, setUnit] = useState(() => loadUnitPreference());
  const [recentCities, setRecentCities] = useState(() => loadRecentCities());
  const [activeLocation, setActiveLocation] = useState(() => loadLastCity());
  const [weatherData, setWeatherData] = useState(null);
  const [status, setStatus] = useState(() => (loadLastCity() ? 'loading' : 'idle'));
  const [errorMessage, setErrorMessage] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const requestAbortRef = useRef(null);
  const weatherDataRef = useRef(weatherData);

  useEffect(() => {
    weatherDataRef.current = weatherData;
  }, [weatherData]);

  const loadForecastForLocation = useCallback(
    async (location, { saveHistory = true, silentRefresh = false } = {}) => {
      if (!location) return;

      if (requestAbortRef.current) {
        requestAbortRef.current.abort();
      }
      const controller = new AbortController();
      requestAbortRef.current = controller;

      setActiveLocation(location);
      saveLastCity(location);
      setErrorMessage('');

      if (silentRefresh && weatherDataRef.current) {
        setIsRefreshing(true);
      } else {
        setStatus('loading');
      }

      try {
        const forecast = await fetchWeatherForecast(location, controller.signal);
        setWeatherData(forecast);
        setStatus('success');

        const resolvedCity = {
          ...location,
          name: forecast.location.name,
        };
        setActiveLocation(resolvedCity);
        saveLastCity(resolvedCity);

        if (saveHistory) {
          const updated = saveRecentCity(resolvedCity);
          setRecentCities(updated);
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setErrorMessage(
          err?.message || 'Unable to load weather forecast for this location.'
        );
        if (!silentRefresh || !weatherDataRef.current) {
          setStatus('error');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsRefreshing(false);
        }
      }
    },
    []
  );

  // Initial load if a city was persisted in localStorage
  useEffect(() => {
    const initialCity = loadLastCity();
    if (!initialCity) return undefined;

    const controller = new AbortController();
    requestAbortRef.current = controller;

    (async () => {
      try {
        const forecast = await fetchWeatherForecast(initialCity, controller.signal);
        setWeatherData(forecast);
        setStatus('success');
        const resolvedCity = {
          ...initialCity,
          name: forecast.location.name,
        };
        setActiveLocation(resolvedCity);
        saveLastCity(resolvedCity);
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setErrorMessage(
          err?.message || 'Unable to load weather forecast for this location.'
        );
        setStatus('error');
      }
    })();

    return () => {
      controller.abort();
    };
  }, []);

  function handleSelectCity(city) {
    loadForecastForLocation(city, { saveHistory: true });
  }

  function handleToggleUnit(nextUnit) {
    setUnit(nextUnit);
    saveUnitPreference(nextUnit);
  }

  function handleRefresh() {
    if (!activeLocation) return;
    loadForecastForLocation(activeLocation, {
      saveHistory: false,
      silentRefresh: true,
    });
  }

  function handleUseCurrentLocation() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setErrorMessage('Geolocation is not supported by your browser.');
      setStatus('error');
      return;
    }

    setIsLocating(true);
    setErrorMessage('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const resolved = await reverseGeocodeLocation(latitude, longitude);
          await loadForecastForLocation(resolved, { saveHistory: true });
        } finally {
          setIsLocating(false);
        }
      },
      (geoErr) => {
        setIsLocating(false);
        let msg = 'Unable to retrieve your current location.';
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          msg =
            'Location permission was denied. Please allow location access in your browser or search for a city above.';
        } else if (geoErr.code === geoErr.POSITION_UNAVAILABLE) {
          msg = 'Location information is currently unavailable. Try searching by city name.';
        } else if (geoErr.code === geoErr.TIMEOUT) {
          msg = 'Location request timed out. Please try again or search by city name.';
        }
        setErrorMessage(msg);
        setStatus('error');
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }

  function handleRemoveRecent(cityKey) {
    const updated = removeRecentCity(cityKey);
    setRecentCities(updated);
  }

  function handleClearRecent() {
    const updated = clearRecentCities();
    setRecentCities(updated);
  }

  function handleGoHome() {
    requestAbortRef.current?.abort();
    setActiveLocation(null);
    setWeatherData(null);
    setErrorMessage('');
    setStatus('idle');
    saveLastCity(null);
  }

  const bgWeatherCode = weatherData?.current?.weatherCode ?? 2;
  const bgIsDay = weatherData?.current?.isDay ?? true;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full text-slate-100">
        <WeatherBackground weatherCode={bgWeatherCode} isDay={bgIsDay} />

        <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
          <HeaderBar
            onSelectCity={handleSelectCity}
            onUseLocation={handleUseCurrentLocation}
            onRefresh={handleRefresh}
            onToggleUnit={handleToggleUnit}
            unit={unit}
            isLocating={isLocating}
            isRefreshing={isRefreshing}
            hasWeather={status === 'success' && Boolean(weatherData)}
            lastUpdated={weatherData?.fetchedAt}
            onGoHome={handleGoHome}
          />

          <RecentCities
            cities={recentCities}
            activeLocation={activeLocation}
            onSelectCity={handleSelectCity}
            onRemoveCity={handleRemoveRecent}
            onClearAll={handleClearRecent}
          />

          <main className="flex-1">
            <AnimatePresence mode="wait">
              {status === 'loading' && <LoadingSkeleton key="loading" />}

              {status === 'error' && (
                <ErrorState
                  key="error"
                  message={errorMessage}
                  onRetry={
                    activeLocation
                      ? () => loadForecastForLocation(activeLocation, { saveHistory: false })
                      : null
                  }
                  onUseLocation={handleUseCurrentLocation}
                />
              )}

              {status === 'idle' && (
                <EmptyState
                  key="empty"
                  onSelectCity={handleSelectCity}
                  onUseLocation={handleUseCurrentLocation}
                  isLocating={isLocating}
                />
              )}

              {status === 'success' && weatherData && (
                <motion.div
                  key={`${weatherData.location.latitude}_${weatherData.location.longitude}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  {/* Top Grid: Hero Current Weather + Metrics & Sun Cycle */}
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-5">
                      <CurrentWeatherCard
                        location={weatherData.location}
                        current={weatherData.current}
                        unit={unit}
                      />
                    </div>

                    <div className="flex flex-col gap-6 lg:col-span-7">
                      <MetricsGrid current={weatherData.current} unit={unit} />
                      <SunCycleCard
                        sunrise={weatherData.current.sunrise}
                        sunset={weatherData.current.sunset}
                        currentTime={weatherData.current.time}
                      />
                    </div>
                  </div>

                  {/* Middle: 24-Hour Forecast */}
                  <HourlyForecast hourly={weatherData.hourly} unit={unit} />

                  {/* Bottom: 7-Day Forecast */}
                  <SevenDayForecast daily={weatherData.daily} unit={unit} />
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}

export default App;
