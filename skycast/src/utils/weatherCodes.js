/**
 * WMO Weather interpretation codes (WW) used by Open-Meteo.
 * Maps every standard WMO code (0-99) to display metadata and visual effect categories.
 */

const WMO_CODE_MAP = {
  0: {
    label: 'Clear Sky',
    shortLabel: 'Clear',
    description: 'Unobstructed skies and crisp visibility.',
    category: 'clear',
  },
  1: {
    label: 'Mainly Clear',
    shortLabel: 'Mostly Clear',
    description: 'Mostly sunny with a few drifting high clouds.',
    category: 'partly-cloudy',
  },
  2: {
    label: 'Partly Cloudy',
    shortLabel: 'Partly Cloudy',
    description: 'Balanced mix of sun breaks and scattered clouds.',
    category: 'partly-cloudy',
  },
  3: {
    label: 'Overcast',
    shortLabel: 'Overcast',
    description: 'A dense cloud canopy blankets the sky.',
    category: 'cloudy',
  },
  45: {
    label: 'Fog',
    shortLabel: 'Fog',
    description: 'Low-lying mist reducing surface visibility.',
    category: 'fog',
  },
  48: {
    label: 'Depositing Rime Fog',
    shortLabel: 'Rime Fog',
    description: 'Freezing fog forming frost crystals on surfaces.',
    category: 'fog',
  },
  51: {
    label: 'Light Drizzle',
    shortLabel: 'Lt Drizzle',
    description: 'Fine, gentle mist-like precipitation.',
    category: 'drizzle',
  },
  53: {
    label: 'Moderate Drizzle',
    shortLabel: 'Drizzle',
    description: 'Steady light drizzle across the area.',
    category: 'drizzle',
  },
  55: {
    label: 'Dense Drizzle',
    shortLabel: 'Dense Drizzle',
    description: 'Persistent, damp drizzle under low clouds.',
    category: 'drizzle',
  },
  56: {
    label: 'Light Freezing Drizzle',
    shortLabel: 'Frz Drizzle',
    description: 'Cold drizzle that may glaze exposed surfaces.',
    category: 'drizzle',
  },
  57: {
    label: 'Dense Freezing Drizzle',
    shortLabel: 'Frz Drizzle',
    description: 'Heavy freezing drizzle; watch for slick roads.',
    category: 'drizzle',
  },
  61: {
    label: 'Slight Rain',
    shortLabel: 'Light Rain',
    description: 'Gentle showers passing through.',
    category: 'rain',
  },
  63: {
    label: 'Moderate Rain',
    shortLabel: 'Rain',
    description: 'Steady rainfall with overcast skies.',
    category: 'rain',
  },
  65: {
    label: 'Heavy Rain',
    shortLabel: 'Heavy Rain',
    description: 'Strong downpours and wet conditions.',
    category: 'rain',
  },
  66: {
    label: 'Light Freezing Rain',
    shortLabel: 'Frz Rain',
    description: 'Icy rain freezing on contact.',
    category: 'rain',
  },
  67: {
    label: 'Heavy Freezing Rain',
    shortLabel: 'Heavy Frz Rain',
    description: 'Significant freezing rain; hazardous surfaces.',
    category: 'rain',
  },
  71: {
    label: 'Slight Snowfall',
    shortLabel: 'Light Snow',
    description: 'Soft, light snowflakes drifting down.',
    category: 'snow',
  },
  73: {
    label: 'Moderate Snowfall',
    shortLabel: 'Snow',
    description: 'Steady snowfall accumulating gradually.',
    category: 'snow',
  },
  75: {
    label: 'Heavy Snowfall',
    shortLabel: 'Heavy Snow',
    description: 'Dense snowfall reducing visibility.',
    category: 'snow',
  },
  77: {
    label: 'Snow Grains',
    shortLabel: 'Snow Grains',
    description: 'Fine icy snow grains falling from stratus clouds.',
    category: 'snow',
  },
  80: {
    label: 'Slight Rain Showers',
    shortLabel: 'Showers',
    description: 'Brief, passing light rain showers.',
    category: 'rain',
  },
  81: {
    label: 'Moderate Rain Showers',
    shortLabel: 'Rain Showers',
    description: 'Intermittent bursts of moderate rain.',
    category: 'rain',
  },
  82: {
    label: 'Violent Rain Showers',
    shortLabel: 'Heavy Showers',
    description: 'Intense, fast-moving rain squalls.',
    category: 'rain',
  },
  85: {
    label: 'Slight Snow Showers',
    shortLabel: 'Snow Showers',
    description: 'Passing flurries and light snow bursts.',
    category: 'snow',
  },
  86: {
    label: 'Heavy Snow Showers',
    shortLabel: 'Heavy Flurries',
    description: 'Intense bursts of wind-driven snow.',
    category: 'snow',
  },
  95: {
    label: 'Thunderstorm',
    shortLabel: 'Thunderstorm',
    description: 'Active lightning, thunder, and gusty rain.',
    category: 'thunderstorm',
  },
  96: {
    label: 'Thunderstorm with Slight Hail',
    shortLabel: 'T-Storm & Hail',
    description: 'Electrical storm accompanied by small hail.',
    category: 'thunderstorm',
  },
  99: {
    label: 'Thunderstorm with Heavy Hail',
    shortLabel: 'Severe Storm',
    description: 'Severe thunderstorm with heavy hailstones.',
    category: 'thunderstorm',
  },
};

export function getWeatherMeta(code, isDay = true) {
  const entry = WMO_CODE_MAP[code] || {
    label: 'Atmospheric Shift',
    shortLabel: 'Variable',
    description: 'Changing sky conditions reported.',
    category: 'cloudy',
  };

  return {
    ...entry,
    code,
    isDay: Boolean(isDay),
    theme: getCategoryTheme(entry.category, Boolean(isDay)),
  };
}

function getCategoryTheme(category, isDay) {
  switch (category) {
    case 'clear':
      return isDay
        ? {
            orbPrimary: 'from-cyan-400/12 via-zinc-700/10 to-transparent',
            orbSecondary: 'from-amber-400/10 via-zinc-800/10 to-transparent',
            badge: 'bg-cyan-400/12 text-cyan-200 border-cyan-400/25',
            accentText: 'text-cyan-300',
          }
        : {
            orbPrimary: 'from-zinc-500/14 via-indigo-500/10 to-transparent',
            orbSecondary: 'from-cyan-500/10 via-zinc-800/10 to-transparent',
            badge: 'bg-indigo-400/12 text-indigo-200 border-indigo-400/25',
            accentText: 'text-indigo-300',
          };
    case 'partly-cloudy':
      return {
        orbPrimary: 'from-zinc-400/12 via-sky-500/10 to-transparent',
        orbSecondary: 'from-purple-500/10 via-zinc-800/10 to-transparent',
        badge: 'bg-sky-400/12 text-sky-200 border-sky-400/25',
        accentText: 'text-sky-300',
      };
    case 'cloudy':
    case 'fog':
      return {
        orbPrimary: 'from-zinc-400/12 via-neutral-600/10 to-transparent',
        orbSecondary: 'from-zinc-600/12 via-neutral-800/10 to-transparent',
        badge: 'bg-white/10 text-zinc-200 border-white/20',
        accentText: 'text-zinc-300',
      };
    case 'drizzle':
    case 'rain':
      return {
        orbPrimary: 'from-sky-500/14 via-zinc-700/10 to-transparent',
        orbSecondary: 'from-zinc-600/12 via-indigo-900/10 to-transparent',
        badge: 'bg-sky-400/12 text-sky-200 border-sky-400/25',
        accentText: 'text-sky-300',
      };
    case 'snow':
      return {
        orbPrimary: 'from-white/10 via-cyan-300/10 to-transparent',
        orbSecondary: 'from-zinc-400/10 via-zinc-700/10 to-transparent',
        badge: 'bg-white/12 text-zinc-100 border-white/25',
        accentText: 'text-zinc-100',
      };
    case 'thunderstorm':
      return {
        orbPrimary: 'from-purple-500/16 via-zinc-800/12 to-transparent',
        orbSecondary: 'from-cyan-500/10 via-zinc-900/12 to-transparent',
        badge: 'bg-purple-400/15 text-purple-200 border-purple-400/25',
        accentText: 'text-purple-300',
      };
    default:
      return {
        orbPrimary: 'from-zinc-400/12 via-neutral-700/10 to-transparent',
        orbSecondary: 'from-zinc-600/10 via-neutral-800/10 to-transparent',
        badge: 'bg-white/10 text-zinc-200 border-white/20',
        accentText: 'text-cyan-300',
      };
  }
}
