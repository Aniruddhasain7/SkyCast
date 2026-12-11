import { motion } from 'framer-motion';
import {
  CloudRain,
  Droplets,
  Eye,
  Gauge,
  Navigation,
  Sun,
  Wind,
} from 'lucide-react';
import {
  formatVisibility,
  formatWindSpeed,
  getPressureDescriptor,
  getUvLevel,
  getVisibilityLabel,
  getWindCompass,
} from '../utils/formatters';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.08,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function MetricsGrid({ current, unit }) {
  const humidity = current.humidity;
  const uvValue =
    current.uvIndex !== null && current.uvIndex !== undefined
      ? Number(current.uvIndex.toFixed(1))
      : null;
  const uvMeta = getUvLevel(uvValue);
  const uvPercent = uvValue !== null ? Math.min(100, Math.round((uvValue / 11) * 100)) : 0;

  const pressureVal =
    current.pressure !== null && current.pressure !== undefined
      ? Math.round(current.pressure)
      : null;

  const compass = getWindCompass(current.windDirection);

  const cards = [
    {
      id: 'humidity',
      label: 'Humidity',
      icon: Droplets,
      iconColor: 'text-cyan-300',
      value: humidity !== null && humidity !== undefined ? `${Math.round(humidity)}%` : 'N/A',
      subtext:
        humidity === null || humidity === undefined
          ? 'Unavailable'
          : humidity >= 75
          ? 'Humid air'
          : humidity <= 35
          ? 'Dry air'
          : 'Comfortable',
      barPercent: humidity ?? 0,
      barGradient: 'from-cyan-400 to-blue-500',
    },
    {
      id: 'wind',
      label: 'Wind',
      icon: Wind,
      iconColor: 'text-sky-300',
      value: formatWindSpeed(current.windSpeed, unit),
      subtext:
        current.windGusts !== null && current.windGusts !== undefined
          ? `Gusts ${formatWindSpeed(current.windGusts, unit)} • ${compass}`
          : `Direction ${compass}`,
      extra:
        current.windDirection !== null && current.windDirection !== undefined ? (
          <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">
            <Navigation
              className="h-3 w-3 text-cyan-300 transition-transform duration-500"
              style={{ transform: `rotate(${current.windDirection}deg)` }}
            />
            <span>{compass}</span>
          </div>
        ) : null,
    },
    {
      id: 'pressure',
      label: 'Pressure',
      icon: Gauge,
      iconColor: 'text-indigo-300',
      value: pressureVal !== null ? `${pressureVal} hPa` : 'N/A',
      subtext: getPressureDescriptor(pressureVal),
    },
    {
      id: 'visibility',
      label: 'Visibility',
      icon: Eye,
      iconColor: 'text-teal-300',
      value: formatVisibility(current.visibility, unit),
      subtext: getVisibilityLabel(current.visibility),
    },
    {
      id: 'uv',
      label: 'UV Index',
      icon: Sun,
      iconColor: 'text-amber-300',
      value: uvValue !== null ? String(uvValue) : 'N/A',
      subtext: uvMeta.label,
      subtextClass: uvMeta.colorClass,
      barPercent: uvPercent,
      barGradient: uvMeta.barClass,
    },
    {
      id: 'precipitation',
      label: 'Precipitation',
      icon: CloudRain,
      iconColor: 'text-purple-300',
      value:
        current.precipProb !== null && current.precipProb !== undefined
          ? `${Math.round(current.precipProb)}%`
          : current.precipitation !== null && current.precipitation !== undefined
          ? `${current.precipitation} mm`
          : 'N/A',
      subtext:
        current.cloudCover !== null && current.cloudCover !== undefined
          ? `Cloud cover ${Math.round(current.cloudCover)}%`
          : 'Chance of rain',
    },
  ];

  return (
    <motion.section
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      aria-label="Detailed atmospheric metrics"
      className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <motion.article
            key={card.id}
            variants={cardVariants}
            whileHover={{ y: -3, transition: { duration: 0.18 } }}
            className="glass-card flex flex-col justify-between rounded-3xl p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                  <Icon className={`h-4 w-4 ${card.iconColor}`} />
                </span>
                <span className="text-xs font-medium text-slate-300">{card.label}</span>
              </div>
              {card.extra}
            </div>

            <div className="mt-4">
              <p className="font-mono-num text-xl font-bold tracking-tight text-white sm:text-2xl">
                {card.value}
              </p>
              <p className={`mt-1 text-xs font-medium ${card.subtextClass || 'text-slate-400'}`}>
                {card.subtext}
              </p>
            </div>

            {typeof card.barPercent === 'number' && (
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(4, card.barPercent)}%` }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                  className={`h-full rounded-full bg-gradient-to-r ${card.barGradient}`}
                />
              </div>
            )}
          </motion.article>
        );
      })}
    </motion.section>
  );
}
