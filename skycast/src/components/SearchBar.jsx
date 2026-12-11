import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, MapPin, Search, X } from 'lucide-react';
import { searchCities } from '../services/weatherApi';

export default function SearchBar({ onSelectCity }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isFocused, setIsFocused] = useState(false);

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const listboxId = useId();

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearching(true);
      setSearchError('');
      try {
        const cities = await searchCities(trimmed, controller.signal);
        setResults(cities);
        setActiveIndex(cities.length > 0 ? 0 : -1);
        setIsOpen(true);
      } catch (err) {
        if (err?.name !== 'AbortError') {
          setSearchError(err.message || 'Could not search cities.');
          setResults([]);
          setIsOpen(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function handleSelect(city) {
    onSelectCity({
      id: city.id,
      name: city.name,
      country: city.country,
      admin1: city.admin1,
      latitude: city.latitude,
      longitude: city.longitude,
      isCurrentLocation: false,
    });
    setQuery('');
    setResults([]);
    setIsOpen(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
  }

  function handleKeyDown(e) {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'Enter') && results.length > 0) {
      setIsOpen(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Enter') {
      if (isOpen && activeIndex >= 0 && results[activeIndex]) {
        e.preventDefault();
        handleSelect(results[activeIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      inputRef.current?.blur();
    }
  }

  const showDropdown = isOpen && query.trim().length >= 2;

  return (
    <div ref={containerRef} className="relative w-full">
      <motion.div
        animate={{
          boxShadow: isFocused
            ? '0 0 0 2px rgba(56, 189, 248, 0.45), 0 12px 32px -8px rgba(14, 165, 233, 0.35)'
            : '0 8px 24px -10px rgba(2, 6, 23, 0.5)',
        }}
        transition={{ duration: 0.2 }}
        className="glass-pill relative flex items-center rounded-2xl px-3.5 py-2.5 transition-colors"
      >
        <Search className="mr-2.5 h-4 w-4 shrink-0 text-cyan-300/80" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            const nextVal = e.target.value;
            setQuery(nextVal);
            if (nextVal.trim().length < 2) {
              setResults([]);
              setSearchError('');
              setIsSearching(false);
              setActiveIndex(-1);
              setIsOpen(false);
            } else {
              setIsOpen(true);
            }
          }}
          onFocus={() => {
            setIsFocused(true);
            if (query.trim().length >= 2) setIsOpen(true);
          }}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          placeholder="Search city (e.g. Tokyo, London, Seattle)..."
          aria-label="Search weather by city name"
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls={listboxId}
          aria-autocomplete="list"
          className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-400 outline-none sm:text-base"
        />

        <div className="ml-2 flex items-center gap-1.5">
          {isSearching && (
            <Loader2 className="h-4 w-4 animate-spin text-cyan-400" aria-label="Searching" />
          )}
          {query.length > 0 && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                setQuery('');
                setResults([]);
                setSearchError('');
                setIsOpen(false);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-slate-100"
            >
              <X className="h-4 w-4" />
            </motion.button>
          )}
        </div>
      </motion.div>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            id={listboxId}
            role="listbox"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="glass-panel absolute top-full right-0 left-0 z-50 mt-2 overflow-hidden rounded-2xl p-1.5"
          >
            {searchError ? (
              <div className="px-3 py-4 text-center text-sm text-rose-300">
                {searchError}
              </div>
            ) : isSearching && results.length === 0 ? (
              <div className="flex items-center justify-center gap-2 px-3 py-4 text-sm text-slate-300">
                <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
                <span>Finding matching cities...</span>
              </div>
            ) : results.length === 0 ? (
              <div className="px-3 py-4 text-center text-sm text-slate-400">
                No cities found matching &ldquo;{query.trim()}&rdquo;.
              </div>
            ) : (
              <ul className="max-h-72 space-y-0.5 overflow-y-auto custom-scrollbar">
                {results.map((city, idx) => {
                  const isActive = idx === activeIndex;
                  const subtitle = [city.admin1, city.country].filter(Boolean).join(', ');
                  return (
                    <li key={`${city.id}_${idx}`}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => handleSelect(city)}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors ${
                          isActive
                            ? 'bg-cyan-400/15 text-white'
                            : 'text-slate-200 hover:bg-white/8'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <MapPin className="h-4 w-4 shrink-0 text-cyan-400" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{city.name}</p>
                            {subtitle && (
                              <p className="truncate text-xs text-slate-400">{subtitle}</p>
                            )}
                          </div>
                        </div>
                        <span className="font-mono-num ml-3 shrink-0 rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-slate-400">
                          {city.latitude.toFixed(1)}°, {city.longitude.toFixed(1)}°
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
