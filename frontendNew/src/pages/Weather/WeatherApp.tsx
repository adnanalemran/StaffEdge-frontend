/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useCallback } from 'react';
import { FiSearch, FiMapPin, FiWind, FiDroplet, FiSun, FiCloud, FiX, FiMoon, FiSun as FiSunIcon } from 'react-icons/fi';
import { WiHumidity, WiBarometer } from 'react-icons/wi';
import { toast } from 'react-hot-toast';
import Button from '../../components/ui/button/Button';
import PageMeta from '../../components/common/PageMeta';
import debounce from 'lodash/debounce';
import { useTheme } from '../../context/ThemeContext';

interface WeatherData {
    name: string;
    sys: { 
        country: string;
        sunrise: number;
        sunset: number;
    };
    main: { 
        temp: number;
        feels_like: number;
        humidity: number;
        pressure: number;
    };
    weather: { 
        description: string; 
        icon: string;
        main: string;
    }[];
    wind: {
        speed: number;
        deg: number;
    };
    visibility: number;
}

interface ForecastItem {
    dt: number;
    dt_txt: string;
    main: { 
        temp: number;
        feels_like: number;
        humidity: number;
    };
    weather: { 
        description: string; 
        icon: string;
        main: string;
    }[];
    wind: {
        speed: number;
    };
    pop: number; // Probability of precipitation
}

interface CitySuggestion {
    name: string;
    country: string;
    state?: string;
}

const WeatherApp = () => {
    const { theme, toggleTheme } = useTheme();
    const [city, setCity] = useState<string>('');
    const [current, setCurrent] = useState<WeatherData | null>(null);
    const [forecast, setForecast] = useState<ForecastItem[]>([]);
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [recentSearches, setRecentSearches] = useState<string[]>(() => {
        const saved = localStorage.getItem('recentSearches');
        if (!saved) return [];
        try {
            return JSON.parse(saved);
        } catch (error) {
            console.error('Error parsing recent searches from localStorage:', error);
            localStorage.removeItem('recentSearches'); // Remove corrupted data
            return [];
        }
    });
    const [suggestions, setSuggestions] = useState<CitySuggestion[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

    const apiKey = 'f44f382d553e21b24dd22fb7855ab149';

    useEffect(() => {
        // Load last searched city from localStorage
        const lastCity = localStorage.getItem('lastCity');
        if (lastCity) {
            setCity(lastCity);
            fetchWeatherByCity(lastCity);
        }
    }, []);

    useEffect(() => {
        // Save recent searches to localStorage
        localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
    }, [recentSearches]);

    const addToRecentSearches = (cityName: string) => {
        setRecentSearches(prev => {
            const filtered = prev.filter(city => city !== cityName);
            return [cityName, ...filtered].slice(0, 5);
        });
    };

    const fetchWeatherByCity = async (cityName: string) => {
        setLoading(true);
        setError('');
        try {
            const [cur, fore] = await Promise.all([
                fetch(`https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${apiKey}&units=metric`),
                fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${apiKey}&units=metric`)
            ]);

            if (!cur.ok || !fore.ok) {
                throw new Error('City not found');
            }

            const currentData: WeatherData = await cur.json();
            const forecastData = await fore.json();
            updateWeather(currentData, forecastData.list);
            addToRecentSearches(cityName);
            localStorage.setItem('lastCity', cityName);
            toast.success(`Weather data for ${cityName} updated!`);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch weather');
            setCurrent(null);
            setForecast([]);
            toast.error(err.message || 'Failed to fetch weather');
        }
        setLoading(false);
    };

    const fetchWeatherByCoords = async (lat: number, lon: number) => {
        setLoading(true);
        try {
            const [cur, fore] = await Promise.all([
                fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`),
                fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`)
            ]);

            if (!cur.ok || !fore.ok) {
                throw new Error('Location not found');
            }

            const currentData: WeatherData = await cur.json();
            const forecastData = await fore.json();
            updateWeather(currentData, forecastData.list);
            addToRecentSearches(currentData.name);
            localStorage.setItem('lastCity', currentData.name);
            toast.success(`Weather data for ${currentData.name} updated!`);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch weather');
            setCurrent(null);
            setForecast([]);
            toast.error(err.message || 'Failed to fetch weather');
        }
        setLoading(false);
    };

    const updateWeather = (currentData: WeatherData, forecastList: ForecastItem[]) => {
        setCurrent(currentData);
        const daily = forecastList.filter((item) => item.dt_txt.includes('12:00:00'));
        setForecast(daily);
        setError('');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (city.trim()) {
            fetchWeatherByCity(city.trim());
        }
    };

    const handleUseLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    fetchWeatherByCoords(latitude, longitude);
                },
                () => {
                    setError('Location access denied.');
                    toast.error('Location access denied');
                }
            );
        } else {
            setError('Geolocation not supported.');
            toast.error('Geolocation not supported');
        }
    };

    const getWeatherIcon = (weatherMain: string) => {
        switch (weatherMain.toLowerCase()) {
            case 'clear':
                return <FiSun className="text-yellow-500" />;
            case 'clouds':
                return <FiCloud className="text-gray-500" />;
            case 'rain':
                return <FiDroplet className="text-blue-500" />;
            default:
                return <FiCloud className="text-gray-500" />;
        }
    };

    const formatTime = (timestamp: number) => {
        return new Date(timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    // Debounced search function for city suggestions
    const debouncedSearch = useCallback(
        debounce(async (searchTerm: string) => {
            if (searchTerm.length < 2) {
                setSuggestions([]);
                return;
            }

            setIsLoadingSuggestions(true);
            try {
                const response = await fetch(
                    `https://api.openweathermap.org/geo/1.0/direct?q=${searchTerm}&limit=5&appid=${apiKey}`
                );
                const data = await response.json();
                setSuggestions(data.map((item: any) => ({
                    name: item.name,
                    country: item.country,
                    state: item.state
                })));
            } catch (error) {
                console.error('Error fetching suggestions:', error);
            } finally {
                setIsLoadingSuggestions(false);
            }
        }, 300),
        []
    );

    useEffect(() => {
        if (city.trim()) {
            debouncedSearch(city.trim());
        } else {
            setSuggestions([]);
        }
    }, [city, debouncedSearch]);

    // Loading skeleton component
    const WeatherSkeleton = ({ theme }: { theme: 'light' | 'dark' }) => (
        <div className="animate-pulse">
            <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className={`rounded-xl p-6 h-48 ${
                    theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                }`}></div>
                <div className="grid grid-cols-2 gap-4">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className={`rounded-xl p-4 h-24 ${
                            theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                        }`}></div>
                    ))}
                </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className={`rounded-xl p-4 h-48 ${
                        theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                    }`}></div>
                ))}
            </div>
        </div>
    );

    const handleSuggestionClick = (suggestion: CitySuggestion) => {
        setCity(suggestion.name);
        setShowSuggestions(false);
        fetchWeatherByCity(suggestion.name);
    };

    return (
        <div className={`min-h-screen transition-colors duration-200 ${
            theme === 'dark' 
                ? 'bg-gradient-to-br from-gray-900 to-gray-800 text-white' 
                : 'bg-gradient-to-br from-blue-50 to-blue-100 text-gray-800'
        } py-8`}>
            <PageMeta title="Weather Forecast" description="Real-time weather information and forecasts" />
            
            <div className="   mx-auto px-4">
                <div className={`rounded-2xl shadow-xl p-6 mb-6 transition-colors duration-200 ${
                    theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                }`}>
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-3xl font-bold text-center">Weather Forecast</h1>
                        <button
                            onClick={toggleTheme}
                            className={`p-2 rounded-full transition-colors duration-200 ${
                                theme === 'dark' 
                                    ? 'bg-gray-700 hover:bg-gray-600 text-yellow-300' 
                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}
                            aria-label="Toggle theme"
                        >
                            {theme === 'dark' ? <FiSunIcon size={20} /> : <FiMoon size={20} />}
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="flex gap-3 mb-4">
                        <div className="relative flex-1">
                            <FiSearch className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                            }`} />
                            <input
                                className={`w-full pl-10 pr-4 py-3 rounded-lg transition-colors duration-200 ${
                                    theme === 'dark'
                                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500'
                                        : 'bg-white border-gray-300 text-gray-800 placeholder-gray-500 focus:ring-blue-500 focus:border-transparent'
                                } border focus:ring-2`}
                                placeholder="Enter city name..."
                                value={city}
                                onChange={(e) => {
                                    setCity(e.target.value);
                                    setShowSuggestions(true);
                                }}
                                onFocus={() => setShowSuggestions(true)}
                            />
                            {city && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setCity('');
                                        setSuggestions([]);
                                    }}
                                    className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${
                                        theme === 'dark' ? 'text-gray-400 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'
                                    }`}
                                >
                                    <FiX />
                                </button>
                            )}
                            
                            {/* Suggestions dropdown */}
                            {showSuggestions && (city.trim().length > 0 || isLoadingSuggestions) && (
                                <div className={`absolute z-10 w-full mt-1 rounded-lg shadow-lg border max-h-60 overflow-auto ${
                                    theme === 'dark' 
                                        ? 'bg-gray-700 border-gray-600' 
                                        : 'bg-white border-gray-200'
                                }`}>
                                    {isLoadingSuggestions ? (
                                        <div className={`p-4 text-center ${
                                            theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                                        }`}>
                                            Loading suggestions...
                                        </div>
                                    ) : suggestions.length > 0 ? (
                                        <ul>
                                            {suggestions.map((suggestion, index) => (
                                                <li
                                                    key={`${suggestion.name}-${index}`}
                                                    className={`px-4 py-2 cursor-pointer flex items-center justify-between ${
                                                        theme === 'dark'
                                                            ? 'hover:bg-gray-600 text-white'
                                                            : 'hover:bg-blue-50 text-gray-800'
                                                    }`}
                                                    onClick={() => handleSuggestionClick(suggestion)}
                                                >
                                                    <span>{suggestion.name}</span>
                                                    <span className={`text-sm ${
                                                        theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                                                    }`}>
                                                        {suggestion.state ? `${suggestion.state}, ` : ''}
                                                        {suggestion.country}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : city.trim().length > 1 ? (
                                        <div className={`p-4 text-center ${
                                            theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                                        }`}>
                                            No cities found
                                        </div>
                                    ) : null}
                                </div>
                            )}
                        </div>
                        <Button 
                            variant={theme === 'dark' ? 'secondary' : 'primary'}
                            size="lg"
                            disabled={loading}
                            className="min-w-[120px]"
                        >
                            {loading ? 'Loading...' : 'Search'}
                        </Button>
                    </form>

                    <Button 
                        onClick={handleUseLocation} 
                        variant={theme === 'dark' ? 'outline-dark' : 'outline'}
                        size="lg" 
                        className="w-full mb-6"
                        disabled={loading}
                    >
                        <FiMapPin className="mr-2" />
                        Use My Location
                    </Button>

                    {recentSearches.length > 0 && (
                        <div className="mb-6">
                            <h3 className={`text-sm font-semibold mb-2 ${
                                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                            }`}>Recent Searches</h3>
                            <div className="flex flex-wrap gap-2">
                                {recentSearches.map((search) => (
                                    <button
                                        key={search}
                                        onClick={() => fetchWeatherByCity(search)}
                                        className={`px-3 py-1 rounded-full text-sm transition-colors duration-200 ${
                                            theme === 'dark'
                                                ? 'bg-gray-700 text-blue-400 hover:bg-gray-600'
                                                : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                                        }`}
                                    >
                                        {search}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {loading ? (
                        <WeatherSkeleton theme={theme} />
                    ) : (
                        <>
                            {error && (
                                <div className={`p-4 rounded-lg mb-6 text-center ${
                                    theme === 'dark' 
                                        ? 'bg-red-900/50 text-red-400' 
                                        : 'bg-red-50 text-red-600'
                                }`}>
                                    {error}
                                </div>
                            )}

                            {current && (
                                <div className="grid md:grid-cols-2 gap-6 mb-8">
                                    <div className={`rounded-xl p-6 ${
                                        theme === 'dark'
                                            ? 'bg-gradient-to-br from-blue-600 to-blue-700'
                                            : 'bg-gradient-to-br from-blue-500 to-blue-600'
                                    } text-white`}>
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h2 className="text-2xl font-bold">{current.name}, {current.sys.country}</h2>
                                                <p className="text-blue-100 capitalize">{current.weather[0].description}</p>
                                            </div>
                                            <div className="text-4xl">
                                                {getWeatherIcon(current.weather[0].main)}
                                            </div>
                                        </div>
                                        <div className="text-5xl font-bold mb-4">
                                            {Math.round(current.main.temp)}°C
                                        </div>
                                        <p className="text-blue-100">Feels like {Math.round(current.main.feels_like)}°C</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        {[
                                            { icon: <FiWind className="mr-2" />, label: 'Wind', value: `${current.wind.speed} m/s` },
                                            { icon: <WiHumidity className="text-2xl mr-2" />, label: 'Humidity', value: `${current.main.humidity}%` },
                                            { icon: <WiBarometer className="text-2xl mr-2" />, label: 'Pressure', value: `${current.main.pressure} hPa` },
                                            { icon: <FiSun className="mr-2" />, label: 'Visibility', value: `${current.visibility / 1000} km` }
                                        ].map((item, index) => (
                                            <div key={index} className={`rounded-xl p-4 ${
                                                theme === 'dark' ? 'bg-gray-700' : 'bg-white shadow-sm'
                                            }`}>
                                                <div className={`flex items-center mb-2 ${
                                                    theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                                                }`}>
                                                    {item.icon}
                                                    <span>{item.label}</span>
                                                </div>
                                                <p className={`text-xl font-semibold ${
                                                    theme === 'dark' ? 'text-white' : 'text-gray-800'
                                                }`}>{item.value}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {forecast.length > 0 && (
                                <div>
                                    <h3 className={`text-xl font-semibold mb-4 ${
                                        theme === 'dark' ? 'text-white' : 'text-gray-800'
                                    }`}>5-Day Forecast</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                                        {forecast.map((item) => (
                                            <div key={item.dt} className={`rounded-xl p-4 transition-shadow duration-200 ${
                                                theme === 'dark'
                                                    ? 'bg-gray-700 hover:bg-gray-600'
                                                    : 'bg-white shadow-sm hover:shadow-md'
                                            }`}>
                                                <p className={`font-semibold mb-2 ${
                                                    theme === 'dark' ? 'text-white' : 'text-gray-800'
                                                }`}>
                                                    {new Date(item.dt_txt).toLocaleDateString(undefined, {
                                                        weekday: 'short',
                                                        month: 'short',
                                                        day: 'numeric'
                                                    })}
                                                </p>
                                                <div className="flex justify-center mb-2">
                                                    <img
                                                        src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
                                                        alt={item.weather[0].description}
                                                        className="w-16 h-16"
                                                    />
                                                </div>
                                                <p className={`text-center capitalize mb-2 ${
                                                    theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                                                }`}>
                                                    {item.weather[0].description}
                                                </p>
                                                <div className={`flex justify-between text-sm ${
                                                    theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                                                }`}>
                                                    <span>High: {Math.round(item.main.temp)}°</span>
                                                    <span>Low: {Math.round(item.main.feels_like)}°</span>
                                                </div>
                                                <div className={`mt-2 text-sm ${
                                                    theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                                                }`}>
                                                    <div className="flex items-center justify-between">
                                                        <span>Rain: {Math.round(item.pop * 100)}%</span>
                                                        <span>Wind: {item.wind.speed} m/s</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default WeatherApp;
