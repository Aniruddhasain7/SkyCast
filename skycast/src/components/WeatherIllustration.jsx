import { useId } from 'react';
import { getWeatherMeta } from '../utils/weatherCodes';

const SIZE_CLASSES = {
  sm: 'w-8 h-8',
  md: 'w-11 h-11',
  lg: 'w-28 h-28 sm:w-32 sm:h-32',
  xl: 'w-32 h-32 sm:w-36 sm:h-36',
};

export default function WeatherIllustration({
  weatherCode = 0,
  isDay = true,
  size = 'md',
  className = '',
}) {
  const uid = useId().replace(/:/g, '');
  const { category } = getWeatherMeta(weatherCode, isDay);
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const isDetailed = size === 'lg' || size === 'xl';

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center ${sizeClass} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className="h-full w-full overflow-visible drop-shadow-[0_10px_18px_rgba(14,165,233,0.22)]"
      >
        <defs>
          <linearGradient id={`sunCore-${uid}`} x1="25" y1="20" x2="75" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="55%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>

          <linearGradient id={`moonCore-${uid}`} x1="30" y1="22" x2="80" y2="78" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e0e7ff" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>

          <linearGradient id={`cloudLight-${uid}`} x1="20" y1="42" x2="96" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="55%" stopColor="#dbeafe" />
            <stop offset="100%" stopColor="#93c5fd" />
          </linearGradient>

          <linearGradient id={`cloudDark-${uid}`} x1="24" y1="42" x2="96" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="55%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>

          <linearGradient id={`boltGrad-${uid}`} x1="56" y1="74" x2="66" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>

        {/* CLEAR DAY */}
        {category === 'clear' && isDay && (
          <g>
            <circle
              cx="60"
              cy="60"
              r="34"
              fill="#fbbf24"
              opacity="0.18"
              className="animate-sun-halo"
            />
            <g className="animate-sun-rays">
              {Array.from({ length: 12 }).map((_, idx) => {
                const angle = idx * 30;
                return (
                  <line
                    key={idx}
                    x1="60"
                    y1="14"
                    x2="60"
                    y2="22"
                    stroke="#fde047"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    transform={`rotate(${angle} 60 60)`}
                  />
                );
              })}
            </g>
            <circle cx="60" cy="60" r="24" fill={`url(#sunCore-${uid})`} />
          </g>
        )}

        {/* CLEAR NIGHT */}
        {category === 'clear' && !isDay && (
          <g>
            <circle
              cx="60"
              cy="60"
              r="34"
              fill="#818cf8"
              opacity="0.16"
              className="animate-sun-halo"
            />
            <path
              d="M72 28C54.5 28 40 42.5 40 60c0 17.5 14.5 32 32 32 6.8 0 13.1-2.1 18.3-5.8-3.2.8-6.6 1.2-10.1 1.2-17.1 0-31-13.9-31-31 0-11.2 6-21.1 14.9-26.6A32.2 32.2 0 0 0 72 28Z"
              fill={`url(#moonCore-${uid})`}
            />
            <circle cx="88" cy="36" r="2.5" fill="#e0f2fe" className="animate-star" />
            <circle
              cx="32"
              cy="34"
              r="2"
              fill="#c7d2fe"
              className="animate-star"
              style={{ animationDelay: '-1.2s' }}
            />
            <circle
              cx="94"
              cy="64"
              r="1.8"
              fill="#bae6fd"
              className="animate-star"
              style={{ animationDelay: '-0.6s' }}
            />
          </g>
        )}

        {/* PARTLY CLOUDY */}
        {category === 'partly-cloudy' && (
          <g>
            {isDay ? (
              <g transform="translate(-12, -10)">
                <g className="animate-sun-rays">
                  {Array.from({ length: 8 }).map((_, idx) => (
                    <line
                      key={idx}
                      x1="54"
                      y1="20"
                      x2="54"
                      y2="26"
                      stroke="#fde047"
                      strokeWidth="3"
                      strokeLinecap="round"
                      transform={`rotate(${idx * 45} 54 50)`}
                    />
                  ))}
                </g>
                <circle cx="54" cy="50" r="16" fill={`url(#sunCore-${uid})`} />
              </g>
            ) : (
              <path
                d="M46 22c-10.5 0-19 8.5-19 19 0 10.5 8.5 19 19 19 4 0 7.8-1.3 10.9-3.4-2 .5-4 .7-6 .7-10.2 0-18.4-8.2-18.4-18.4 0-6.7 3.6-12.5 8.9-15.8A19 19 0 0 0 46 22Z"
                fill={`url(#moonCore-${uid})`}
              />
            )}
            <g className="animate-float-cloud">
              <CloudShape fill={`url(#cloudLight-${uid})`} />
            </g>
          </g>
        )}

        {/* CLOUDY / OVERCAST */}
        {category === 'cloudy' && (
          <g>
            <g opacity="0.55" transform="translate(-10, -14) scale(0.85)">
              <CloudShape fill={`url(#cloudDark-${uid})`} />
            </g>
            <g className="animate-float-cloud">
              <CloudShape fill={`url(#cloudLight-${uid})`} />
            </g>
          </g>
        )}

        {/* FOG */}
        {category === 'fog' && (
          <g>
            <g className="animate-float-cloud" opacity="0.88">
              <CloudShape fill={`url(#cloudLight-${uid})`} transform="translate(0, -10)" />
            </g>
            <g className="animate-fog">
              <rect x="20" y="84" width="80" height="5" rx="2.5" fill="#94a3b8" opacity="0.7" />
              <rect x="28" y="94" width="64" height="5" rx="2.5" fill="#cbd5e1" opacity="0.55" />
              {isDetailed && (
                <rect x="36" y="104" width="48" height="4" rx="2" fill="#94a3b8" opacity="0.4" />
              )}
            </g>
          </g>
        )}

        {/* DRIZZLE & RAIN */}
        {(category === 'drizzle' || category === 'rain') && (
          <g>
            <g className="animate-float-cloud">
              <CloudShape
                fill={category === 'rain' ? `url(#cloudDark-${uid})` : `url(#cloudLight-${uid})`}
                transform="translate(0, -8)"
              />
            </g>
            {[38, 54, 70, 84].slice(0, category === 'drizzle' ? 3 : 4).map((x, idx) => (
              <line
                key={x}
                x1={x}
                y1="82"
                x2={x - 4}
                y2={category === 'drizzle' ? '90' : '96'}
                stroke="#38bdf8"
                strokeWidth={category === 'drizzle' ? '2.5' : '3.2'}
                strokeLinecap="round"
                className="animate-icon-rain"
                style={{ animationDelay: `${idx * 0.28}s` }}
              />
            ))}
          </g>
        )}

        {/* SNOW */}
        {category === 'snow' && (
          <g>
            <g className="animate-float-cloud">
              <CloudShape fill={`url(#cloudLight-${uid})`} transform="translate(0, -8)" />
            </g>
            {[38, 54, 70, 84].map((x, idx) => (
              <circle
                key={x}
                cx={x}
                cy="86"
                r={idx % 2 === 0 ? '3.4' : '2.8'}
                fill="#e0f2fe"
                className="animate-icon-snow"
                style={{ animationDelay: `${idx * 0.45}s` }}
              />
            ))}
          </g>
        )}

        {/* THUNDERSTORM */}
        {category === 'thunderstorm' && (
          <g>
            <g className="animate-float-cloud">
              <CloudShape fill={`url(#cloudDark-${uid})`} transform="translate(0, -10)" />
            </g>
            <path
              d="M64 72L51 90h11l-4 18 17-22H63l5-14Z"
              fill={`url(#boltGrad-${uid})`}
            />
            {[38, 82].map((x, idx) => (
              <line
                key={x}
                x1={x}
                y1="80"
                x2={x - 3}
                y2="92"
                stroke="#38bdf8"
                strokeWidth="3"
                strokeLinecap="round"
                className="animate-icon-rain"
                style={{ animationDelay: `${idx * 0.4}s` }}
              />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}

function CloudShape({ fill, transform = '' }) {
  return (
    <path
      transform={transform}
      d="M34 86h52a16 16 0 0 0 2.4-31.8A22 22 0 0 0 46 47a17 17 0 0 0-12 39Z"
      fill={fill}
    />
  );
}
