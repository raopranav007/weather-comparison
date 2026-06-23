import { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { 
  Search, 
  Trash2, 
  Wind, 
  Droplets, 
  AlertCircle, 
  RefreshCw, 
  Filter, 
  X, 
  Thermometer, 
  ChevronRight, 
  Check 
} from 'lucide-react';
import './App.css';

// Default cities configuration
const DEFAULT_CITIES = [
  { name: 'New York', country: 'United States', admin1: 'New York', latitude: 40.7128, longitude: -74.0060 },
  { name: 'London', country: 'United Kingdom', admin1: 'England', latitude: 51.5074, longitude: -0.1278 },
  { name: 'Tokyo', country: 'Japan', admin1: 'Tokyo', latitude: 35.6762, longitude: 139.6503 }
];

// Map WMO Weather Interpretation Codes (WW)
// to descriptive names, matching emojis, styles, and rain/snow flag
const getWeatherDetails = (code) => {
  const mapping = {
    0: { label: 'Clear Sky', emoji: '☀️', bg: 'from-amber-500/10 to-orange-500/20 border-orange-500/30 text-orange-400', isRainSnow: false },
    1: { label: 'Mainly Clear', emoji: '🌤️', bg: 'from-amber-400/10 to-blue-400/15 border-amber-400/30 text-amber-300', isRainSnow: false },
    2: { label: 'Partly Cloudy', emoji: '⛅', bg: 'from-slate-400/10 to-blue-400/15 border-slate-400/30 text-slate-300', isRainSnow: false },
    3: { label: 'Overcast', emoji: '☁️', bg: 'from-slate-500/10 to-slate-700/20 border-slate-500/30 text-slate-400', isRainSnow: false },
    45: { label: 'Foggy', emoji: '🌫️', bg: 'from-slate-600/15 to-slate-800/25 border-slate-600/30 text-slate-400', isRainSnow: false },
    48: { label: 'Depositing Rime Fog', emoji: '🌫️', bg: 'from-slate-600/15 to-slate-800/25 border-slate-600/30 text-slate-400', isRainSnow: false },
    51: { label: 'Light Drizzle', emoji: '🌧️', bg: 'from-blue-600/10 to-cyan-700/20 border-blue-500/30 text-blue-400', isRainSnow: true },
    53: { label: 'Moderate Drizzle', emoji: '🌧️', bg: 'from-blue-600/10 to-cyan-700/20 border-blue-500/30 text-blue-400', isRainSnow: true },
    55: { label: 'Dense Drizzle', emoji: '🌧️', bg: 'from-blue-600/15 to-cyan-700/25 border-blue-500/40 text-blue-400', isRainSnow: true },
    56: { label: 'Light Freezing Drizzle', emoji: '🌨️', bg: 'from-sky-400/10 to-blue-500/20 border-sky-400/30 text-sky-300', isRainSnow: true },
    57: { label: 'Dense Freezing Drizzle', emoji: '🌨️', bg: 'from-sky-400/15 to-blue-500/25 border-sky-400/40 text-sky-300', isRainSnow: true },
    61: { label: 'Slight Rain', emoji: '🌧️', bg: 'from-blue-500/15 to-indigo-600/25 border-blue-500/30 text-blue-400', isRainSnow: true },
    63: { label: 'Moderate Rain', emoji: '🌧️', bg: 'from-blue-500/20 to-indigo-600/30 border-blue-500/40 text-blue-400', isRainSnow: true },
    65: { label: 'Heavy Rain', emoji: '🌧️', bg: 'from-blue-600/25 to-indigo-700/40 border-blue-600/50 text-blue-300', isRainSnow: true },
    66: { label: 'Light Freezing Rain', emoji: '🌨️', bg: 'from-sky-400/10 to-indigo-500/20 border-sky-400/30 text-sky-300', isRainSnow: true },
    67: { label: 'Heavy Freezing Rain', emoji: '🌨️', bg: 'from-sky-400/15 to-indigo-500/25 border-sky-400/40 text-sky-300', isRainSnow: true },
    71: { label: 'Slight Snowfall', emoji: '❄️', bg: 'from-sky-300/10 to-slate-200/10 border-sky-300/30 text-sky-200', isRainSnow: true },
    73: { label: 'Moderate Snowfall', emoji: '❄️', bg: 'from-sky-300/15 to-slate-200/15 border-sky-300/40 text-sky-200', isRainSnow: true },
    75: { label: 'Heavy Snowfall', emoji: '❄️', bg: 'from-sky-300/20 to-slate-200/20 border-sky-300/50 text-white', isRainSnow: true },
    77: { label: 'Snow Grains', emoji: '❄️', bg: 'from-sky-300/10 to-slate-200/10 border-sky-300/30 text-sky-200', isRainSnow: true },
    80: { label: 'Slight Rain Showers', emoji: '🌦️', bg: 'from-blue-500/15 to-indigo-600/20 border-blue-500/30 text-blue-400', isRainSnow: true },
    81: { label: 'Moderate Rain Showers', emoji: '🌦️', bg: 'from-blue-500/20 to-indigo-600/25 border-blue-500/40 text-blue-400', isRainSnow: true },
    82: { label: 'Violent Rain Showers', emoji: '🌧️', bg: 'from-blue-600/25 to-indigo-700/35 border-blue-600/50 text-blue-300', isRainSnow: true },
    85: { label: 'Slight Snow Showers', emoji: '🌨️', bg: 'from-sky-300/15 to-slate-200/15 border-sky-300/30 text-sky-200', isRainSnow: true },
    86: { label: 'Heavy Snow Showers', emoji: '🌨️', bg: 'from-sky-300/20 to-slate-200/20 border-sky-300/40 text-white', isRainSnow: true },
    95: { label: 'Thunderstorm', emoji: '⛈️', bg: 'from-purple-600/15 to-slate-900/30 border-purple-500/30 text-purple-400', isRainSnow: true },
    96: { label: 'Thunderstorm with Hail', emoji: '⛈️', bg: 'from-purple-600/20 to-slate-900/40 border-purple-500/40 text-purple-300', isRainSnow: true },
    99: { label: 'Thunderstorm with Heavy Hail', emoji: '⛈️', bg: 'from-purple-600/25 to-slate-900/50 border-purple-600/50 text-purple-300', isRainSnow: true }
  };
  return mapping[code] || { label: 'Unknown', emoji: '🌡️', bg: 'from-slate-500/10 to-slate-600/10 border-slate-500/30 text-slate-300', isRainSnow: false };
};

// Get dynamic weather card background theme based on temperature and rain/snow
const getCardStyle = (weatherCode, tempCelsius) => {
  const weather = getWeatherDetails(weatherCode);
  if (weather.isRainSnow) {
    return weather.bg;
  }
  // Base on temperature
  if (tempCelsius >= 28) {
    return 'from-orange-500/15 to-amber-500/5 border-orange-500/30 text-orange-400';
  } else if (tempCelsius <= 10) {
    return 'from-sky-500/15 to-blue-600/5 border-sky-500/20 text-sky-300';
  }
  // Moderate/nice weather
  return 'from-emerald-500/10 to-teal-500/5 border-emerald-500/25 text-emerald-400';
};

// Formatter for day abbreviation
const getDayLabel = (dateStr) => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const d = new Date(dateStr);
  return days[d.getDay()];
};

function App() {
  const [cities, setCities] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [unit, setUnit] = useState('C'); // 'C' or 'F'
  const [sortBy, setSortBy] = useState('default'); // 'default', 'temp-desc'
  const [filterRainSnow, setFilterRainSnow] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);

  // Preload default cities on component mount
  useEffect(() => {
    const preloadDefaultCities = async () => {
      setIsLoadingWeather(true);
      setErrorMessage(null);
      const preloadedList = [];

      for (const city of DEFAULT_CITIES) {
        try {
          const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
          const res = await fetch(weatherUrl);
          if (!res.ok) throw new Error(`Weather fetch failed for ${city.name}`);
          
          const data = await res.json();
          
          // Map daily forecast to 5 days
          const forecastList = [];
          for (let i = 0; i < 5; i++) {
            forecastList.push({
              date: data.daily.time[i],
              tempMax: data.daily.temperature_2m_max[i],
              tempMin: data.daily.temperature_2m_min[i],
              weatherCode: data.daily.weather_code[i]
            });
          }

          preloadedList.push({
            id: `${city.latitude}-${city.longitude}-${city.name}`,
            name: city.name,
            country: city.country,
            admin1: city.admin1,
            latitude: city.latitude,
            longitude: city.longitude,
            current: {
              temp: data.current.temperature_2m,
              humidity: data.current.relative_humidity_2m,
              weatherCode: data.current.weather_code,
              windSpeed: data.current.wind_speed_10m
            },
            forecast: forecastList
          });
        } catch (err) {
          console.error(`Error loading preloaded city ${city.name}:`, err);
        }
      }

      setCities(preloadedList);
      setIsLoadingWeather(false);
    };

    preloadDefaultCities();
  }, []);

  // Search cities query handler (geocoding API)
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchQuery)}&count=5&language=en&format=json`
        );
        const data = await res.json();
        setSearchResults(data.results || []);
      } catch (err) {
        console.error('Geocoding search failed:', err);
      } finally {
        setIsSearching(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Fetch weather data for a city selected from geocoding
  const handleSelectCity = async (selected) => {
    // Check if city is already in the comparison list
    const cityId = `${selected.latitude}-${selected.longitude}-${selected.name}`;
    if (cities.some(c => c.id === cityId)) {
      setErrorMessage(`"${selected.name}" is already in your comparison.`);
      setSearchQuery('');
      setSearchResults([]);
      return;
    }

    setIsLoadingWeather(true);
    setErrorMessage(null);
    setSearchQuery('');
    setSearchResults([]);

    try {
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${selected.latitude}&longitude=${selected.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
      const res = await fetch(weatherUrl);
      if (!res.ok) throw new Error('Unable to fetch weather details from server.');

      const data = await res.json();

      // Build forecast list (5 days)
      const forecastList = [];
      for (let i = 0; i < 5; i++) {
        forecastList.push({
          date: data.daily.time[i],
          tempMax: data.daily.temperature_2m_max[i],
          tempMin: data.daily.temperature_2m_min[i],
          weatherCode: data.daily.weather_code[i]
        });
      }

      const newCity = {
        id: cityId,
        name: selected.name,
        country: selected.country || '',
        admin1: selected.admin1 || '',
        latitude: selected.latitude,
        longitude: selected.longitude,
        current: {
          temp: data.current.temperature_2m,
          humidity: data.current.relative_humidity_2m,
          weatherCode: data.current.weather_code,
          windSpeed: data.current.wind_speed_10m
        },
        forecast: forecastList
      };

      setCities(prev => [...prev, newCity]);
    } catch (err) {
      setErrorMessage(err.message || 'Error fetching weather details.');
    } finally {
      setIsLoadingWeather(false);
    }
  };

  // Remove city handler
  const handleRemoveCity = (id) => {
    setCities(prev => prev.filter(c => c.id !== id));
  };

  // Unit conversion helpers
  const convertTemp = (val) => {
    if (unit === 'F') {
      return Math.round((val * 9) / 5 + 32);
    }
    return Math.round(val);
  };

  const convertWindSpeed = (val) => {
    if (unit === 'F') {
      return `${Math.round(val * 0.621371)} mph`;
    }
    return `${Math.round(val)} km/h`;
  };

  // Process cities list (Filtering + Sorting)
  const processedCities = cities
    .filter(city => {
      if (!filterRainSnow) return true;
      const weather = getWeatherDetails(city.current.weatherCode);
      return weather.isRainSnow;
    })
    .sort((a, b) => {
      if (sortBy === 'temp-desc') {
        return b.current.temp - a.current.temp;
      }
      return 0; // Default addition order
    });

  // Prepare chart dataset
  const chartData = processedCities.map(city => ({
    name: city.name,
    highTemp: convertTemp(city.forecast[0].tempMax),
    celsiusHigh: city.forecast[0].tempMax // raw celsius value for gradient decisions
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
      {/* Brand Header */}
      <header className="flex flex-col md:flex-row justify-between items-center mb-8 md:mb-12 gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-indigo-200 to-purple-400 bg-clip-text text-transparent select-none">
            AeroCompare
          </h1>
          <p className="text-slate-400 mt-2 text-sm md:text-base font-light">
            Real-time weather analytics and multi-city comparison
          </p>
        </div>

        {/* F/C Toggle Button */}
        <div className="flex items-center gap-1 bg-slate-900/60 p-1 rounded-full border border-slate-800">
          <button
            onClick={() => setUnit('C')}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-300 ${
              unit === 'C'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            °Celsius
          </button>
          <button
            onClick={() => setUnit('F')}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-300 ${
              unit === 'F'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            °Fahrenheit
          </button>
        </div>
      </header>

      {/* Main Control Panel (Search, Filter, Sort) */}
      <section className="glass-panel rounded-2xl p-6 mb-8 border border-slate-800/80 shadow-xl relative z-45">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Geocoding Search Bar */}
          <div className="lg:col-span-6 relative">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Add a city
            </label>
            <div className="relative">
              <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
              <input
                type="text"
                placeholder="Search by city name (e.g. Paris, Sydney...)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsInputFocused(true)}
                onBlur={() => setTimeout(() => setIsInputFocused(false), 200)}
                className="w-full bg-slate-955 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 rounded-xl pl-12 pr-10 py-3.5 text-sm text-slate-200 placeholder-slate-500 outline-none transition-all"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-3.5 text-slate-505 hover:text-slate-300 transition"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Geocoding Search Dropdown */}
            {isInputFocused && (searchQuery.trim().length > 0 || isSearching) && (
              <div className="absolute left-0 right-0 mt-2 bg-slate-950/95 border border-slate-805 rounded-xl shadow-2xl overflow-hidden z-50 backdrop-blur-md">
                {isSearching ? (
                  <div className="flex items-center justify-center py-6 text-slate-400 gap-3">
                    <RefreshCw className="h-4 w-4 animate-spin text-indigo-400" />
                    <span className="text-xs">Searching database...</span>
                  </div>
                ) : searchResults.length > 0 ? (
                  <ul>
                    {searchResults.map((result) => (
                      <li key={result.id}>
                        <button
                          type="button"
                          onMouseDown={() => handleSelectCity(result)}
                          className="w-full text-left px-5 py-3 hover:bg-indigo-900/30 text-slate-300 hover:text-white flex justify-between items-center text-sm border-b border-slate-900/50 last:border-b-0 transition duration-150"
                        >
                          <div>
                            <span className="font-semibold">{result.name}</span>
                            {result.admin1 && (
                              <span className="text-slate-500 text-xs ml-1">
                                , {result.admin1}
                              </span>
                            )}
                            {result.country && (
                              <span className="text-slate-400 text-xs ml-1">
                                ({result.country})
                              </span>
                            )}
                          </div>
                          <ChevronRight className="h-4 w-4 text-slate-500" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="py-6 text-center text-slate-500 text-xs">
                    No matching cities found
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sort Control */}
          <div className="lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Sort Comparison
            </label>
            <div className="flex bg-slate-955 rounded-xl border border-slate-800 p-1.5">
              <button
                onClick={() => setSortBy('default')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                  sortBy === 'default'
                    ? 'bg-slate-900 text-indigo-300 border border-slate-800'
                    : 'text-slate-400 hover:text-slate-205'
                }`}
              >
                Default
              </button>
              <button
                onClick={() => setSortBy('temp-desc')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  sortBy === 'temp-desc'
                    ? 'bg-slate-900 text-indigo-300 border border-slate-800'
                    : 'text-slate-400 hover:text-slate-205'
                }`}
              >
                Temp (High → Low)
              </button>
            </div>
          </div>

          {/* Filter Control */}
          <div className="lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Filter Weather
            </label>
            <button
              onClick={() => setFilterRainSnow(!filterRainSnow)}
              className={`w-full py-3 px-4 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all ${
                filterRainSnow
                  ? 'bg-indigo-950/40 border-indigo-500/60 text-indigo-200 shadow-md'
                  : 'bg-slate-955 border-slate-800 text-slate-400 hover:text-slate-205 hover:border-slate-700'
              }`}
            >
              <span className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Rain / Snow Today Only
              </span>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                filterRainSnow ? 'bg-indigo-500 border-indigo-400 text-white' : 'border-slate-700'
              }`}>
                {filterRainSnow && <Check className="h-3 w-3" />}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Error Alert Display */}
      {errorMessage && (
        <div className="mb-8 flex items-center justify-between p-4 bg-red-950/40 border border-red-500/30 rounded-xl text-red-350 text-sm">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-400" />
            <span>{errorMessage}</span>
          </div>
          <button 
            onClick={() => setErrorMessage(null)}
            className="text-red-450 hover:text-red-300 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Comparison Analytics Chart Section */}
      {processedCities.length > 0 ? (
        <section className="glass-panel rounded-2xl p-6 mb-8 border border-slate-800/80 shadow-xl">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-205 flex items-center gap-2">
                <Thermometer className="h-5 w-5 text-indigo-400" />
                Max Temp Comparison Today
              </h2>
              <p className="text-slate-500 text-xs mt-1">
                Comparing today's high temperatures across the added cities
              </p>
            </div>
            <span className="bg-slate-900 border border-slate-800 px-3 py-1 rounded-md text-xs font-semibold text-indigo-300">
              Unit: °{unit}
            </span>
          </div>

          <div className="w-full h-[300px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 10, left: -20, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="warmGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f97316" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#f97316" stopOpacity={0.2}/>
                  </linearGradient>
                  <linearGradient id="coldGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.2}/>
                  </linearGradient>
                  <linearGradient id="modGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.2}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  domain={['auto', 'auto']}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                  contentStyle={{ backgroundColor: 'rgba(17, 25, 40, 0.95)', borderColor: 'rgba(255,255,255,0.1)' }}
                />
                <Bar dataKey="highTemp" radius={[6, 6, 0, 0]} name={`Today's Max Temp (°${unit})`}>
                  {chartData.map((entry, index) => {
                    const temp = entry.celsiusHigh;
                    let fillGrad = "url(#modGrad)";
                    if (temp >= 28) fillGrad = "url(#warmGrad)";
                    else if (temp <= 10) fillGrad = "url(#coldGrad)";
                    return <Cell key={`cell-${index}`} fill={fillGrad} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      ) : null}

      {/* Main Grid View */}
      {isLoadingWeather && cities.length === 0 ? (
        // Initial setup/loading state
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin" />
          <span className="text-slate-400 text-sm">Initialising weather services...</span>
        </div>
      ) : processedCities.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {processedCities.map((city) => {
            const condition = getWeatherDetails(city.current.weatherCode);
            const styleClass = getCardStyle(city.current.weatherCode, city.current.temp);

            return (
              <article 
                key={city.id} 
                className={`glass-panel glass-panel-hover rounded-2xl p-6 border shadow-xl flex flex-col justify-between bg-gradient-to-br ${styleClass}`}
              >
                {/* City Card Header */}
                <div>
                  <div className="flex justify-between items-start">
                    <div className="max-w-[80%]">
                      <h3 className="text-xl font-bold text-slate-105 truncate">
                        {city.name}
                      </h3>
                      <p className="text-slate-400 text-xs font-light truncate mt-1">
                        {city.admin1 ? `${city.admin1}, ` : ''}{city.country}
                      </p>
                    </div>
                    <button
                      onClick={() => handleRemoveCity(city.id)}
                      title={`Remove ${city.name} from comparison`}
                      className="text-slate-500 hover:text-red-400 bg-slate-900/50 hover:bg-red-950/20 p-2 rounded-lg border border-slate-800/80 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Temperature & Basic Condition */}
                  <div className="flex items-center gap-6 my-6">
                    <span className="text-5xl font-black text-white tracking-tight select-none">
                      {convertTemp(city.current.temp)}°
                    </span>
                    <div className="flex flex-col">
                      <span className="text-3xl filter drop-shadow select-none mb-0.5">
                        {condition.emoji}
                      </span>
                      <span className="text-sm font-semibold text-slate-205">
                        {condition.label}
                      </span>
                    </div>
                  </div>

                  {/* Humidity & Wind details */}
                  <div className="grid grid-cols-2 gap-4 py-4 border-t border-b border-slate-800/50 mb-6">
                    <div className="flex items-center gap-3">
                      <Droplets className="h-4 w-4 text-blue-400" />
                      <div>
                        <p className="text-[10px] uppercase font-bold text-slate-500">Humidity</p>
                        <p className="text-sm font-semibold text-slate-300">{city.current.humidity}%</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Wind className="h-4 w-4 text-slate-400" />
                      <div>
                        <p className="text-[10px] uppercase font-bold text-slate-500">Wind</p>
                        <p className="text-sm font-semibold text-slate-300">{convertWindSpeed(city.current.windSpeed)}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 5-Day Forecast strip */}
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                    5-Day Forecast
                  </h4>
                  <div className="grid grid-cols-5 gap-2">
                    {city.forecast.map((day, idx) => {
                      const dayCond = getWeatherDetails(day.weatherCode);
                      return (
                        <div 
                          key={day.date} 
                          className="flex flex-col items-center p-2 rounded-xl bg-slate-950/40 border border-slate-900/60"
                        >
                          <span className="text-[10px] text-slate-400 font-semibold mb-1">
                            {idx === 0 ? 'Today' : getDayLabel(day.date)}
                          </span>
                          <span className="text-lg my-1 select-none" title={dayCond.label}>
                            {dayCond.emoji}
                          </span>
                          <div className="flex flex-col items-center leading-tight">
                            <span className="text-xs font-bold text-slate-200">
                              {convertTemp(day.tempMax)}°
                            </span>
                            <span className="text-[10px] text-slate-500">
                              {convertTemp(day.tempMin)}°
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        // Empty state when no cities match filter
        <div className="glass-panel rounded-2xl py-20 border border-slate-800/80 shadow-xl flex flex-col items-center justify-center text-center px-6">
          <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center border border-slate-800 mb-4">
            <Filter className="h-6 w-6 text-slate-500" />
          </div>
          <h3 className="text-lg font-bold text-slate-300">No cities found matching your filter</h3>
          <p className="text-slate-500 text-sm mt-2 max-w-sm">
            {filterRainSnow 
              ? "None of your compared cities are experiencing rain or snow today. Try untoggling the filter or adding a rainier city."
              : "Try searching and adding cities to start comparing their weather."}
          </p>
          {filterRainSnow && (
            <button
              onClick={() => setFilterRainSnow(false)}
              className="mt-6 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition duration-200 shadow-lg shadow-indigo-900/20"
            >
              Show All Cities
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
