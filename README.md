# 🌤️ SkyCast

A modern, responsive, dark-glassmorphism weather application built with **React 19**, **Vite**, **Tailwind CSS v4**, **Framer Motion**, and **Lucide Icons**, powered by live **Open-Meteo** Geocoding and Forecast APIs.

---

## 🌐 Live Demo

<p align="center">
  <a href="https://skycast5.vercel.app/">
    <img src="https://img.shields.io/badge/Live%20Demo-Open%20SkyCast-06b6d4?style=for-the-badge&logo=googlechrome&logoColor=white&labelColor=000000" alt="Live Demo" />
  </a>
</p>

---

## 📸 App Preview

<p align="center">
  <img src="./screenshot/preview.png" alt="SkyCast Dashboard Preview" />
</p>

---

## ✨ Features

- 🔍 **Live City Search**: Autocomplete city lookup powered by the Open-Meteo Geocoding API with keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`) and debounced requests.
- 🌡️ **Current Weather & Atmospheric Metrics**: Displays live temperature, feels-like temperature, high/low range, humidity, wind speed, gusts, compass direction, pressure (hPa), visibility, UV index, cloud cover, and precipitation probability.
- 📊 **24-Hour & 7-Day Forecasts**:
  - Scrollable 24-hour timeline with an embedded SVG temperature trend curve.
  - Interactive 7-day forecast with proportional weekly temperature range bars and expandable daily details (precipitation, max wind, peak UV, feels-like range).
- ☀️ **Sun Cycle Visualization**: Animated SVG solar arc showing daylight progress, remaining daylight, and exact local sunrise/sunset times.
- 📍 **Browser Geolocation & Featured Cities**: One-click current location weather detection with graceful reverse geocoding and fallback handling, plus quick-select global hub cities (Tokyo, London, New York, Reykjavik, Singapore) on the home screen.
- 🕒 **Recent Cities & Persistence**: Quick-access recent city chips (with remove and clear-all actions), instant `°C` / `°F` switching (also converts wind speed and visibility units), and `localStorage` persistence for recent cities, last selected location, and preferred units.
- 🔄 **Refresh & Lifecycle States**: Manual refresh button with last-updated timestamp, shimmering skeleton loading state, actionable error state, and welcoming empty state (accessible anytime via the SkyCast logo).
- 🎬 **Animations & Accessibility**:
  - Framer Motion dashboard entrances, staggered metric cards, layout transitions, button feedback, and temperature transitions wrapped in `<MotionConfig reducedMotion="user">`.
  - Dark-galaxy backdrop paired with pure CSS animated weather illustrations and ambient effects (floating clouds, rotating sun rays, falling rain, falling snow, fog drift, twinkling stars, and storm flashes) respecting `@media (prefers-reduced-motion: reduce)`.

---

## 🛠️ Tech Stack

- **Framework**: React 19 + Vite 8
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Animations**: Framer Motion + custom CSS keyframes
- **Icons**: `lucide-react` + custom animated SVG weather illustrations
- **Linting**: `oxlint`
- **APIs**:
  - [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
  - [Open-Meteo Weather Forecast API](https://open-meteo.com/en/docs)
  - [BigDataCloud Reverse Geocoding Client API](https://www.bigdatacloud.com/free-api/free-reverse-geocoding-to-city-api) (no key required, optional fallback for browser coordinates)

---

## 📁 Project Structure

```text
Skycast/
├── .oxlintrc.json
├── index.html
├── package.json
├── public/
│   └── logo.png
├── screenshot/
│   └── preview.png
├── src/
│   ├── App.jsx
│   ├── index.css
│   ├── main.jsx
│   ├── assets/
│   │   ├── bg-galaxy.jpg
│   │   └── logo.png
│   ├── components/
│   │   ├── CurrentWeatherCard.jsx
│   │   ├── DashboardStates.jsx
│   │   ├── HeaderBar.jsx
│   │   ├── HourlyForecast.jsx
│   │   ├── MetricsGrid.jsx
│   │   ├── RecentCities.jsx
│   │   ├── SearchBar.jsx
│   │   ├── SevenDayForecast.jsx
│   │   ├── SunCycleCard.jsx
│   │   ├── WeatherBackground.jsx
│   │   └── WeatherIllustration.jsx
│   ├── services/
│   │   └── weatherApi.js
│   └── utils/
│       ├── formatters.js
│       ├── storage.js
│       └── weatherCodes.js
└── vite.config.js
```

---

## 🚀 Getting Started

### 📋 Prerequisites

- **Node.js** 18+ (or 20+) and **npm**

### 📦 Installation

```bash
npm install
```

### ▶️ Run Development Server

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`) in your browser.

### 🧹 Lint & Production Build

```bash
npm run lint
npm run build
npm run preview
```
