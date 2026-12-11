import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, MapPin, Thermometer } from 'lucide-react';
import WeatherIllustration from './WeatherIllustration';
import { getWeatherMeta } from '../utils/weatherCodes';
import { convertTemp, formatDateHeader, formatTemp } from '../utils/formatters';

export default function CurrentWeatherCard({ location, current, unit }) {
  const meta = getWeatherMeta(current.weatherCode, current.isDay);
  const displayTemp = convertTemp(current.tempC, unit);
  const unitSymbol = unit === 'fahrenheit' ? '°F' : '°C';
  const subtitle = [location.admin1, location.country].filter(Boolean).join(', ');

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8"
      aria-label="Current weather conditions"
    >
      {/* Subtle corner glow inside hero card */}
      <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-gradient-to-br from-white/10 via-cyan-400/10 to-transparent blur-2xl" />

      <div className="relative flex flex-col justify-between gap-6">
        {/* Location & Condition Badge */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {location.isCurrentLocation && (
                <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-cyan-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-200">
                  <MapPin className="h-3 w-3" />
                  Current Location
                </span>
              )}
              {location.timezoneAbbreviation && (
                <span className="font-mono-num rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-400">
                  {location.timezoneAbbreviation}
                </span>
              )}
            </div>
            <h2 className="mt-2 truncate text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {location.name}
            </h2>
            {subtitle && (
              <p className="mt-0.5 truncate text-sm text-slate-300">{subtitle}</p>
            )}
            <p className="mt-1.5 text-xs font-medium text-slate-400">
              {formatDateHeader(current.time)}
            </p>
          </div>

          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${meta.theme.badge}`}
          >
            {meta.label}
          </span>
        </div>

        {/* Main Temperature + Animated Illustration */}
        <div className="flex items-center justify-between gap-4 py-2">
          <div>
            <div className="flex items-start">
              <AnimatePresence mode="wait">
                <motion.span
                  key={`${displayTemp}_${unit}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="font-mono-num bg-gradient-to-b from-white via-sky-100 to-cyan-200 bg-clip-text text-6xl font-bold tracking-tighter text-transparent sm:text-7xl"
                >
                  {displayTemp ?? '—'}
                </motion.span>
              </AnimatePresence>
              <span className="mt-2 ml-1 text-2xl font-semibold text-cyan-300 sm:text-3xl">
                {unitSymbol}
              </span>
            </div>
            <p className="mt-2 max-w-xs text-sm text-slate-300">{meta.description}</p>
          </div>

          <WeatherIllustration
            weatherCode={current.weatherCode}
            isDay={current.isDay}
            size="xl"
          />
        </div>

        {/* Feels Like & Today's High / Low */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
              <Thermometer className="h-3.5 w-3.5 text-cyan-300" />
              <span>Feels Like</span>
            </div>
            <AnimatePresence mode="wait">
              <motion.p
                key={`feels_${current.feelsLikeC}_${unit}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="font-mono-num mt-1 text-base font-semibold text-white sm:text-lg"
              >
                {formatTemp(current.feelsLikeC, unit)}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
              <ArrowUp className="h-3.5 w-3.5 text-amber-300" />
              <span>Day High</span>
            </div>
            <AnimatePresence mode="wait">
              <motion.p
                key={`high_${current.todayMaxC}_${unit}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="font-mono-num mt-1 text-base font-semibold text-white sm:text-lg"
              >
                {formatTemp(current.todayMaxC, unit)}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
              <ArrowDown className="h-3.5 w-3.5 text-sky-300" />
              <span>Day Low</span>
            </div>
            <AnimatePresence mode="wait">
              <motion.p
                key={`low_${current.todayMinC}_${unit}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="font-mono-num mt-1 text-base font-semibold text-white sm:text-lg"
              >
                {formatTemp(current.todayMinC, unit)}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
