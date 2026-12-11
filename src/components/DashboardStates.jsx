import { motion } from 'framer-motion';
import { AlertTriangle, Compass, LocateFixed, RefreshCw } from 'lucide-react';
import WeatherIllustration from './WeatherIllustration';

const FEATURED_CITIES = [
  { name: 'Tokyo', country: 'Japan', admin1: 'Tokyo', latitude: 35.6895, longitude: 139.6917 },
  { name: 'London', country: 'United Kingdom', admin1: 'England', latitude: 51.5085, longitude: -0.1257 },
  { name: 'New York', country: 'United States', admin1: 'New York', latitude: 40.7143, longitude: -74.006 },
  { name: 'Reykjavik', country: 'Iceland', admin1: 'Capital Region', latitude: 64.1355, longitude: -21.8954 },
  { name: 'Singapore', country: 'Singapore', admin1: '', latitude: 1.2897, longitude: 103.8501 },
];

export function LoadingSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      aria-label="Loading weather forecast"
      className="space-y-6"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-6 sm:p-8 lg:col-span-5">
          <div className="skeleton-shimmer h-6 w-40 rounded-lg" />
          <div className="skeleton-shimmer mt-2 h-4 w-56 rounded-lg" />
          <div className="mt-8 flex items-center justify-between">
            <div className="skeleton-shimmer h-20 w-32 rounded-2xl" />
            <div className="skeleton-shimmer h-28 w-28 rounded-full" />
          </div>
          <div className="mt-8 grid grid-cols-3 gap-3">
            <div className="skeleton-shimmer h-14 rounded-2xl" />
            <div className="skeleton-shimmer h-14 rounded-2xl" />
            <div className="skeleton-shimmer h-14 rounded-2xl" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:col-span-7">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="glass-card rounded-3xl p-5">
              <div className="skeleton-shimmer h-4 w-20 rounded-md" />
              <div className="skeleton-shimmer mt-5 h-8 w-24 rounded-lg" />
              <div className="skeleton-shimmer mt-3 h-3 w-28 rounded-md" />
            </div>
          ))}
        </div>
      </div>

      <div className="glass-panel rounded-3xl p-6">
        <div className="skeleton-shimmer h-5 w-44 rounded-lg" />
        <div className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-8">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="skeleton-shimmer h-28 rounded-2xl" />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export function ErrorState({ message, onRetry, onUseLocation }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="glass-panel mx-auto max-w-xl rounded-3xl p-8 text-center"
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-400/30 bg-rose-500/15 text-rose-300">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-white">Forecast Unavailable</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-300">
        {message || 'Something went wrong while fetching live weather data.'}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/25"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </motion.button>
        )}
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={onUseLocation}
          className="glass-pill inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-medium text-slate-200 hover:border-cyan-400/40"
        >
          <LocateFixed className="h-4 w-4 text-cyan-300" />
          Use My Location
        </motion.button>
      </div>
    </motion.div>
  );
}

export function EmptyState({ onSelectCity, onUseLocation, isLocating }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="glass-panel relative overflow-hidden rounded-3xl p-8 sm:p-12"
    >
      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="bg-gradient-to-r from-white via-sky-100 to-cyan-300 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl">
            Explore live weather anywhere on Earth.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Search for any city above, detect your current GPS location, or choose a global hub below to view real-time conditions, 24-hour trends, and 7-day outlooks.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={onUseLocation}
              disabled={isLocating}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/25 disabled:opacity-60"
            >
              <LocateFixed className="h-4 w-4" />
              {isLocating ? 'Detecting Location...' : 'Detect My Location'}
            </motion.button>
          </div>

          <div className="mt-8">
            <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-400 uppercase">
              <Compass className="h-3.5 w-3.5 text-cyan-400" />
              Quick Start Destinations
            </p>
            <div className="flex flex-wrap gap-2">
              {FEATURED_CITIES.map((city) => (
                <motion.button
                  key={city.name}
                  type="button"
                  whileHover={{ scale: 1.04, y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onSelectCity(city)}
                  className="glass-pill rounded-full px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/40 hover:bg-cyan-400/15 hover:text-white sm:text-sm"
                >
                  {city.name}, <span className="text-slate-400">{city.country}</span>
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center lg:col-span-5">
          <div className="relative flex h-56 w-56 items-center justify-center rounded-full border border-white/12 bg-gradient-to-br from-white/[0.06] via-zinc-900/50 to-black/60 shadow-inner">
            <WeatherIllustration weatherCode={2} isDay={true} size="xl" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
