import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, ChevronDown, Droplets, Sun, Wind } from 'lucide-react';
import WeatherIllustration from './WeatherIllustration';
import { getWeatherMeta } from '../utils/weatherCodes';
import {
  convertTemp,
  formatDayName,
  formatShortDate,
  formatTemp,
  formatWindSpeed,
} from '../utils/formatters';

export default function SevenDayForecast({ daily, unit }) {
  const [expandedIndex, setExpandedIndex] = useState(0);

  if (!daily || daily.length === 0) return null;

  const weekMin = Math.min(
    ...daily.map((d) => d.tempMinC).filter((v) => v !== null && v !== undefined)
  );
  const weekMax = Math.max(
    ...daily.map((d) => d.tempMaxC).filter((v) => v !== null && v !== undefined)
  );
  const weekSpan = Math.max(1, weekMax - weekMin);

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.2 }}
      aria-label="Seven-day weather forecast"
      className="glass-panel rounded-3xl p-5 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-400/10 text-indigo-300">
            <CalendarDays className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-white sm:text-base">
              7-Day Forecast
            </h3>
            <p className="text-xs text-slate-400">Tap any day for detailed highs, UV &amp; wind</p>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        {daily.map((day, idx) => {
          const meta = getWeatherMeta(day.weatherCode, true);
          const isExpanded = expandedIndex === idx;
          const minVal = convertTemp(day.tempMinC, unit);
          const maxVal = convertTemp(day.tempMaxC, unit);

          const leftPct = Math.max(
            0,
            Math.min(100, (((day.tempMinC ?? weekMin) - weekMin) / weekSpan) * 100)
          );
          const widthPct = Math.max(
            10,
            Math.min(
              100 - leftPct,
              (((day.tempMaxC ?? weekMax) - (day.tempMinC ?? weekMin)) / weekSpan) * 100
            )
          );

          return (
            <motion.div
              key={day.date}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.04 }}
              className={`overflow-hidden rounded-2xl border transition-colors ${
                isExpanded
                  ? 'border-cyan-400/35 bg-white/[0.065]'
                  : 'border-white/8 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.05]'
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedIndex(isExpanded ? -1 : idx)}
                aria-expanded={isExpanded}
                className="grid w-full grid-cols-12 items-center gap-2 px-3.5 py-3 text-left sm:gap-4 sm:px-4"
              >
                {/* Day & Date */}
                <div className="col-span-4 min-w-0 sm:col-span-3">
                  <p className="truncate text-sm font-semibold text-white">
                    {formatDayName(day.date, idx)}
                  </p>
                  <p className="text-[11px] text-slate-400">{formatShortDate(day.date)}</p>
                </div>

                {/* Condition Icon & Label */}
                <div className="col-span-3 flex items-center gap-2 sm:col-span-3">
                  <WeatherIllustration weatherCode={day.weatherCode} isDay={true} size="sm" />
                  <div className="hidden min-w-0 md:block">
                    <p className="truncate text-xs font-medium text-slate-200">
                      {meta.shortLabel}
                    </p>
                    {day.precipProbMax > 0 && (
                      <p className="font-mono-num text-[11px] text-sky-300">
                        {Math.round(day.precipProbMax)}% rain
                      </p>
                    )}
                  </div>
                </div>

                {/* Min - Range Bar - Max */}
                <div className="col-span-4 flex items-center gap-2 sm:col-span-5 sm:gap-3">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={`min_${day.date}_${minVal}_${unit}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="font-mono-num w-8 text-right text-xs font-medium text-slate-400 sm:text-sm"
                    >
                      {minVal !== null ? `${minVal}°` : '—'}
                    </motion.span>
                  </AnimatePresence>

                  <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-amber-300"
                      style={{
                        left: `${leftPct}%`,
                        width: `${widthPct}%`,
                      }}
                    />
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.span
                      key={`max_${day.date}_${maxVal}_${unit}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="font-mono-num w-8 text-left text-xs font-bold text-white sm:text-sm"
                    >
                      {maxVal !== null ? `${maxVal}°` : '—'}
                    </motion.span>
                  </AnimatePresence>
                </div>

                {/* Expand Chevron */}
                <div className="col-span-1 flex justify-end">
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                      isExpanded ? 'rotate-180 text-cyan-300' : ''
                    }`}
                  />
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="overflow-hidden border-t border-white/8 bg-black/40"
                  >
                    <div className="grid grid-cols-2 gap-3 px-4 py-3 text-xs sm:grid-cols-4">
                      <div className="flex items-center gap-2">
                        <Droplets className="h-3.5 w-3.5 text-sky-300" />
                        <div>
                          <p className="text-slate-400">Precipitation</p>
                          <p className="font-mono-num font-semibold text-slate-100">
                            {day.precipProbMax !== null ? `${Math.round(day.precipProbMax)}%` : '0%'}
                            {day.precipSum !== null ? ` (${day.precipSum.toFixed(1)} mm)` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Wind className="h-3.5 w-3.5 text-cyan-300" />
                        <div>
                          <p className="text-slate-400">Max Wind</p>
                          <p className="font-mono-num font-semibold text-slate-100">
                            {formatWindSpeed(day.windSpeedMax, unit)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Sun className="h-3.5 w-3.5 text-amber-300" />
                        <div>
                          <p className="text-slate-400">Peak UV</p>
                          <p className="font-mono-num font-semibold text-slate-100">
                            {day.uvIndexMax !== null ? day.uvIndexMax.toFixed(1) : 'N/A'}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-slate-400">Feels Like Range</p>
                        <p className="font-mono-num font-semibold text-slate-100">
                          {formatTemp(day.feelsMinC, unit, false)} –{' '}
                          {formatTemp(day.feelsMaxC, unit)}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
