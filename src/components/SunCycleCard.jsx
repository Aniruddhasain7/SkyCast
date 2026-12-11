import { motion } from 'framer-motion';
import { Sunrise, Sunset } from 'lucide-react';
import { formatTimeFromIso, toMinutesFromIso } from '../utils/formatters';

export default function SunCycleCard({ sunrise, sunset, currentTime }) {
  const sunriseMins = toMinutesFromIso(sunrise);
  const sunsetMins = toMinutesFromIso(sunset);
  const nowMins = toMinutesFromIso(currentTime);

  const totalDaylight = Math.max(1, sunsetMins - sunriseMins);
  const rawProgress = (nowMins - sunriseMins) / totalDaylight;
  const clampedProgress = Math.max(0, Math.min(1, rawProgress));
  const isDaytime = nowMins >= sunriseMins && nowMins <= sunsetMins;

  // Semicircle arc math: center (130, 100), radius 90, angle from PI (left) to 0 (right)
  const cx = 130;
  const cy = 100;
  const r = 86;
  const theta = Math.PI * (1 - clampedProgress);
  const sunX = cx + r * Math.cos(theta);
  const sunY = cy - r * Math.sin(theta);

  const daylightHours = Math.floor(totalDaylight / 60);
  const daylightRemainMins = totalDaylight % 60;

  let statusText = 'Sun below horizon';
  if (nowMins < sunriseMins) {
    const untilSunrise = sunriseMins - nowMins;
    const h = Math.floor(untilSunrise / 60);
    const m = untilSunrise % 60;
    statusText = `Sunrise in ${h}h ${m}m`;
  } else if (isDaytime) {
    const untilSunset = sunsetMins - nowMins;
    const h = Math.floor(untilSunset / 60);
    const m = untilSunset % 60;
    statusText = `${h}h ${m}m of daylight left`;
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.12 }}
      aria-label="Sunrise and sunset cycle"
      className="glass-panel flex flex-col justify-between rounded-3xl p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-white">Sun Cycle</h3>
          <p className="text-xs text-slate-400">{statusText}</p>
        </div>
        <span className="font-mono-num rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-1 text-[11px] font-medium text-amber-200">
          {daylightHours}h {daylightRemainMins}m day
        </span>
      </div>

      {/* Solar Arc Visualization */}
      <div className="my-3 flex items-center justify-center">
        <svg viewBox="0 0 260 116" className="w-full max-w-[260px] overflow-visible">
          <defs>
            <linearGradient id="sunArcTrack" x1="44" y1="100" x2="216" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
              <stop offset="50%" stopColor="#fbbf24" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#a855f7" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {/* Horizon baseline */}
          <line
            x1="22"
            y1="100"
            x2="238"
            y2="100"
            stroke="rgba(148,163,184,0.22)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {/* Background semicircle */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke="rgba(148,163,184,0.18)"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Progress arc */}
          {isDaytime && (
            <path
              d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${sunX} ${sunY}`}
              fill="none"
              stroke="url(#sunArcTrack)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          )}

          {/* Horizon anchor dots */}
          <circle cx={cx - r} cy={cy} r="4" fill="#fbbf24" opacity="0.7" />
          <circle cx={cx + r} cy={cy} r="4" fill="#a855f7" opacity="0.7" />

          {/* Sun marker */}
          {isDaytime ? (
            <g>
              <circle cx={sunX} cy={sunY} r="12" fill="#fbbf24" opacity="0.22" />
              <circle
                cx={sunX}
                cy={sunY}
                r="6.5"
                fill="#fde047"
                stroke="#fffbeb"
                strokeWidth="2"
              />
            </g>
          ) : (
            <circle
              cx={nowMins < sunriseMins ? cx - r : cx + r}
              cy={cy}
              r="5"
              fill="#64748b"
              stroke="#cbd5e1"
              strokeWidth="1.5"
            />
          )}
        </svg>
      </div>

      {/* Sunrise & Sunset timestamps */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
            <Sunrise className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-400">Sunrise</p>
            <p className="font-mono-num text-sm font-semibold text-white">
              {formatTimeFromIso(sunrise)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-400/15 text-purple-300">
            <Sunset className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-400">Sunset</p>
            <p className="font-mono-num text-sm font-semibold text-white">
              {formatTimeFromIso(sunset)}
            </p>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
