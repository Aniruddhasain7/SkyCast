import { motion } from 'framer-motion';
import { LocateFixed, Loader2, RefreshCw } from 'lucide-react';
import skycastLogo from '../assets/logo.png';
import SearchBar from './SearchBar';

export default function HeaderBar({
  onSelectCity,
  onUseLocation,
  onRefresh,
  onToggleUnit,
  unit,
  isLocating,
  isRefreshing,
  hasWeather,
  lastUpdated,
  onGoHome,
}) {
  const formattedUpdated = lastUpdated
    ? new Date(lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <header className="relative z-40 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center justify-between gap-3">
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onGoHome}
          className="group flex items-center gap-3 text-left focus:outline-none"
          title="SkyCast Home"
        >
          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-black/90 shadow-lg shadow-black/70 ring-1 ring-inset ring-white/10 transition-transform group-hover:scale-105">
            <img
              src={skycastLogo}
              alt="SkyCast logo"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <h1 className="bg-gradient-to-r from-white via-sky-100 to-cyan-300 bg-clip-text text-lg font-bold tracking-tight text-transparent sm:text-xl">
              SkyCast
            </h1>
            <p className="text-xs text-slate-400">
              {formattedUpdated ? `Live • Updated ${formattedUpdated}` : 'Live Atmospheric Forecasts'}
            </p>
          </div>
        </motion.button>

        <div className="flex items-center gap-2 lg:hidden">
          <UnitToggle unit={unit} onToggle={onToggleUnit} />
          {hasWeather && (
            <RefreshButton onRefresh={onRefresh} isRefreshing={isRefreshing} />
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center lg:max-w-2xl lg:justify-end">
        <div className="flex-1">
          <SearchBar onSelectCity={onSelectCity} />
        </div>

        <div className="flex items-center justify-end gap-2">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={onUseLocation}
            disabled={isLocating}
            aria-label="Use current location"
            className="glass-pill inline-flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-sky-100 transition-colors hover:border-cyan-400/40 hover:bg-cyan-400/15 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLocating ? (
              <Loader2 className="h-4 w-4 animate-spin text-cyan-300" />
            ) : (
              <LocateFixed className="h-4 w-4 text-cyan-300" />
            )}
            <span className="whitespace-nowrap">
              {isLocating ? 'Locating...' : 'My Location'}
            </span>
          </motion.button>

          <div className="hidden items-center gap-2 lg:flex">
            <UnitToggle unit={unit} onToggle={onToggleUnit} />
            {hasWeather && (
              <RefreshButton onRefresh={onRefresh} isRefreshing={isRefreshing} />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function UnitToggle({ unit, onToggle }) {
  const options = [
    { value: 'celsius', label: '°C' },
    { value: 'fahrenheit', label: '°F' },
  ];

  return (
    <div
      role="group"
      aria-label="Temperature unit"
      className="glass-pill relative inline-flex items-center rounded-2xl p-1"
    >
      {options.map((opt) => {
        const isActive = unit === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => {
              if (!isActive) onToggle(opt.value);
            }}
            aria-pressed={isActive}
            className={`relative z-10 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
              isActive ? 'text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="unit-pill-indicator"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-cyan-300 to-sky-400 shadow-md shadow-cyan-500/30"
              />
            )}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function RefreshButton({ onRefresh, isRefreshing }) {
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.93 }}
      onClick={onRefresh}
      disabled={isRefreshing}
      aria-label="Refresh weather data"
      title="Refresh live weather"
      className="glass-pill inline-flex h-[42px] w-[42px] items-center justify-center rounded-2xl text-slate-200 transition-colors hover:border-cyan-400/40 hover:bg-cyan-400/15 hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-cyan-300' : ''}`} />
    </motion.button>
  );
}
