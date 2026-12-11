import { getWeatherMeta } from '../utils/weatherCodes';
import bgGalaxy from '../assets/bg-galaxy.jpg';

// Deterministic particle configurations so render stays pure and smooth
const RAIN_DROPS = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  left: `${((i * 29) % 98) + 1}%`,
  duration: `${0.85 + (i % 5) * 0.16}s`,
  delay: `${-((i * 0.37) % 2.4)}s`,
  height: `${18 + (i % 4) * 10}px`,
  opacity: 0.25 + (i % 4) * 0.12,
}));

const SNOW_FLAKES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${((i * 31) % 96) + 2}%`,
  size: `${4 + (i % 4) * 2}px`,
  duration: `${5.5 + (i % 5) * 1.3}s`,
  delay: `${-((i * 0.6) % 5)}s`,
}));

const STARS = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 7) % 98}%`,
  top: `${(i * 13 + 5) % 62}%`,
  size: i % 4 === 0 ? '3px' : '2px',
  duration: `${2.4 + (i % 5) * 0.8}s`,
  delay: `${(i * 0.4) % 3}s`,
}));

const FLOATING_CLOUDS = [
  { id: 1, top: '8%', width: '340px', height: '110px', duration: '44s', delay: '-10s' },
  { id: 2, top: '22%', width: '440px', height: '130px', duration: '58s', delay: '-32s' },
  { id: 3, top: '38%', width: '300px', height: '95px', duration: '50s', delay: '-18s' },
];

export default function WeatherBackground({ weatherCode = 0, isDay = true }) {
  const meta = getWeatherMeta(weatherCode, isDay);
  const { category } = meta;

  const showStars = !isDay && (category === 'clear' || category === 'partly-cloudy');
  const showSunGlow = isDay && (category === 'clear' || category === 'partly-cloudy');
  const showClouds =
    category === 'partly-cloudy' ||
    category === 'cloudy' ||
    category === 'rain' ||
    category === 'drizzle' ||
    category === 'thunderstorm';
  const showRain =
    category === 'rain' || category === 'drizzle' || category === 'thunderstorm';
  const showSnow = category === 'snow';
  const showFog = category === 'fog';
  const showLightning = category === 'thunderstorm';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#030305]"
    >
      {/* Crisp, unblurred galaxy background image */}
      <img
        src={bgGalaxy}
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-center opacity-100"
      />

      {/* Light dark scrim for text contrast without obscuring or blurring the background */}
      <div className="absolute inset-0 bg-black/25" />

      {/* Clear Day Solar Halo */}
      {showSunGlow && (
        <div className="animate-sun-halo absolute -top-24 right-12 h-80 w-80 rounded-full bg-gradient-to-br from-amber-300/20 via-cyan-300/10 to-transparent blur-3xl" />
      )}

      {/* Clear Night Twinkling Stars */}
      {showStars && (
        <div className="absolute inset-0">
          {STARS.map((star) => (
            <span
              key={star.id}
              className="animate-star absolute rounded-full bg-sky-100 shadow-[0_0_8px_rgba(186,230,253,0.9)]"
              style={{
                left: star.left,
                top: star.top,
                width: star.size,
                height: star.size,
                animationDuration: star.duration,
                animationDelay: star.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Drifting Atmospheric Clouds */}
      {showClouds && (
        <div className="absolute inset-0">
          {FLOATING_CLOUDS.map((cloud) => (
            <div
              key={cloud.id}
              className="animate-cloud-drift absolute rounded-full bg-gradient-to-r from-sky-200/10 via-slate-300/15 to-indigo-200/10 blur-2xl"
              style={{
                top: cloud.top,
                width: cloud.width,
                height: cloud.height,
                animationDuration: cloud.duration,
                animationDelay: cloud.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Fog / Mist Layers */}
      {showFog && (
        <div className="absolute inset-0">
          <div className="animate-fog absolute top-1/4 -left-16 h-48 w-[120%] rounded-full bg-slate-300/10 blur-3xl" />
          <div
            className="animate-fog absolute bottom-1/4 -left-16 h-56 w-[120%] rounded-full bg-sky-200/10 blur-3xl"
            style={{ animationDelay: '-5s' }}
          />
        </div>
      )}

      {/* Falling Rain Streaks */}
      {showRain && (
        <div className="absolute inset-0">
          {RAIN_DROPS.map((drop) => (
            <span
              key={drop.id}
              className="animate-rain-bg absolute top-0 w-[1.5px] rounded-full bg-gradient-to-b from-transparent via-cyan-300/70 to-sky-400/90"
              style={{
                left: drop.left,
                height: drop.height,
                opacity: drop.opacity,
                animationDuration:
                  category === 'drizzle'
                    ? `${parseFloat(drop.duration) * 1.4}s`
                    : drop.duration,
                animationDelay: drop.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Falling Snow Flakes */}
      {showSnow && (
        <div className="absolute inset-0">
          {SNOW_FLAKES.map((flake) => (
            <span
              key={flake.id}
              className="animate-snow-bg absolute top-0 rounded-full bg-sky-50/85 shadow-[0_0_8px_rgba(224,242,254,0.85)]"
              style={{
                left: flake.left,
                width: flake.size,
                height: flake.size,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Thunderstorm Lightning Flash Overlay */}
      {showLightning && (
        <div className="animate-lightning absolute inset-0 bg-gradient-to-b from-indigo-200/40 via-purple-300/15 to-transparent" />
      )}
    </div>
  );
}
