import { AnimatePresence, motion } from 'framer-motion';
import { Clock, MapPin, Trash2, X } from 'lucide-react';
import { buildLocationKey } from '../utils/storage';

export default function RecentCities({
  cities,
  activeLocation,
  onSelectCity,
  onRemoveCity,
  onClearAll,
}) {
  if (!cities || cities.length === 0) return null;

  const activeKey = buildLocationKey(activeLocation);

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      aria-label="Recently searched cities"
      className="relative z-20 flex flex-wrap items-center gap-2"
    >
      <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
        <Clock className="h-3.5 w-3.5 text-cyan-400/80" />
        Recent:
      </span>

      <div className="flex flex-wrap items-center gap-2">
        <AnimatePresence mode="popLayout">
          {cities.map((city) => {
            const key = buildLocationKey(city);
            const isActive = key === activeKey;
            return (
              <motion.div
                key={key}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.18 }}
                className={`group inline-flex items-center rounded-full border transition-all ${
                  isActive
                    ? 'border-cyan-400/45 bg-white/12 text-white shadow-sm shadow-black/40'
                    : 'border-white/10 bg-black/45 text-zinc-300 hover:border-white/25 hover:bg-white/10 hover:text-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectCity(city)}
                  className="inline-flex items-center gap-1.5 py-1.5 pr-1.5 pl-3 text-xs font-medium"
                >
                  {city.isCurrentLocation && (
                    <MapPin className="h-3 w-3 text-cyan-300" />
                  )}
                  <span>{city.name}</span>
                  {city.country && (
                    <span className="hidden text-[11px] text-slate-400 sm:inline">
                      {city.country}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveCity(key);
                  }}
                  aria-label={`Remove ${city.name} from recent cities`}
                  className="mr-1 rounded-full p-1 text-slate-400 transition-colors hover:bg-white/15 hover:text-rose-300"
                >
                  <X className="h-3 w-3" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {cities.length > 1 && (
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={onClearAll}
            aria-label="Clear recent cities"
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-slate-400 transition-colors hover:bg-rose-500/15 hover:text-rose-200"
          >
            <Trash2 className="h-3 w-3" />
            <span>Clear</span>
          </motion.button>
        )}
      </div>
    </motion.section>
  );
}
