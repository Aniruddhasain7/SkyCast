import { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Clock, Droplets } from 'lucide-react';
import WeatherIllustration from './WeatherIllustration';
import { convertTemp, formatHourLabel, formatTemp } from '../utils/formatters';

export default function HourlyForecast({ hourly, unit }) {
  const scrollRef = useRef(null);

  if (!hourly || hourly.length === 0) return null;

  const temps = hourly.map((h) => convertTemp(h.tempC, unit)).filter((t) => t !== null);
  const minTemp = temps.length ? Math.min(...temps) : 0;
  const maxTemp = temps.length ? Math.max(...temps) : 10;
  const tempRange = Math.max(1, maxTemp - minTemp);

  // Build smooth SVG sparkline points across 24 hours
  const svgWidth = 720;
  const svgHeight = 58;
  const padY = 12;
  const points = hourly.map((item, idx) => {
    const val = convertTemp(item.tempC, unit) ?? minTemp;
    const x = hourly.length > 1 ? (idx / (hourly.length - 1)) * svgWidth : svgWidth / 2;
    const norm = (val - minTemp) / tempRange;
    const y = svgHeight - padY - norm * (svgHeight - padY * 2);
    return { x, y };
  });

  const linePath = points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    points.length > 1
      ? `${linePath} L ${svgWidth} ${svgHeight} L 0 ${svgHeight} Z`
      : '';

  function scrollByAmount(direction) {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: direction * 300, behavior: 'smooth' });
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.15 }}
      aria-label="Hourly weather forecast"
      className="glass-panel rounded-3xl p-5 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-400/10 text-cyan-300">
            <Clock className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-white sm:text-base">
              24-Hour Forecast
            </h3>
            <p className="text-xs text-slate-400">Hourly temperature &amp; rain outlook</p>
          </div>
        </div>

        <div className="hidden items-center gap-1.5 sm:flex">
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => scrollByAmount(-1)}
            aria-label="Scroll hourly forecast left"
            className="glass-pill flex h-8 w-8 items-center justify-center rounded-xl text-slate-300 hover:border-cyan-400/40 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => scrollByAmount(1)}
            aria-label="Scroll hourly forecast right"
            className="glass-pill flex h-8 w-8 items-center justify-center rounded-xl text-slate-300 hover:border-cyan-400/40 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </motion.button>
        </div>
      </div>

      {/* Temperature Trend Sparkline */}
      <div className="mb-4 overflow-hidden rounded-2xl border border-white/8 bg-white/[0.025] px-3 py-2">
        <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
          <span>24h Temperature Curve</span>
          <span className="font-mono-num text-cyan-200/90">
            Low {minTemp}° / High {maxTemp}°
          </span>
        </div>
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          preserveAspectRatio="none"
          className="h-12 w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="hourlyCurveStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="50%" stopColor="#60a5fa" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
            <linearGradient id="hourlyCurveFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>
          </defs>
          {areaPath && <path d={areaPath} fill="url(#hourlyCurveFill)" />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="url(#hourlyCurveStroke)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {points.map((pt, idx) => (
            <circle
              key={idx}
              cx={pt.x}
              cy={pt.y}
              r={idx === 0 ? '4.5' : '2.2'}
              fill={idx === 0 ? '#67e8f9' : '#bae6fd'}
              opacity={idx === 0 ? 1 : 0.65}
            />
          ))}
        </svg>
      </div>

      {/* Horizontal Hourly Cards */}
      <div
        ref={scrollRef}
        className="custom-scrollbar flex gap-3 overflow-x-auto pb-2"
      >
        {hourly.map((hour) => {
          const precip = hour.precipProb ?? 0;
          return (
            <motion.div
              key={hour.time}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.16 }}
              className={`flex min-w-[82px] shrink-0 flex-col items-center justify-between gap-2.5 rounded-2xl border px-3 py-3.5 text-center transition-colors sm:min-w-[90px] ${
                hour.isNow
                  ? 'border-cyan-400/45 bg-gradient-to-b from-cyan-400/20 to-blue-500/15 shadow-lg shadow-cyan-500/10'
                  : 'border-white/10 bg-white/[0.035] hover:border-white/20 hover:bg-white/[0.07]'
              }`}
            >
              <span
                className={`text-xs font-semibold ${
                  hour.isNow ? 'text-cyan-200' : 'text-slate-300'
                }`}
              >
                {hour.isNow ? 'Now' : formatHourLabel(hour.time)}
              </span>

              <WeatherIllustration
                weatherCode={hour.weatherCode}
                isDay={Boolean(hour.isDay)}
                size="sm"
              />

              <div className="flex h-4 items-center gap-0.5 text-[11px] font-medium text-sky-300">
                {precip > 0 ? (
                  <>
                    <Droplets className="h-3 w-3" />
                    <span className="font-mono-num">{Math.round(precip)}%</span>
                  </>
                ) : (
                  <span className="text-slate-500">—</span>
                )}
              </div>

              <AnimatePresence mode="wait">
                <motion.span
                  key={`${hour.time}_${hour.tempC}_${unit}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="font-mono-num text-sm font-bold text-white sm:text-base"
                >
                  {formatTemp(hour.tempC, unit, false)}
                </motion.span>
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
