/**
 * SkyCast Weather Dashboard - Vanilla JavaScript Implementation
 */

// --- Configuration & Constants ---
const API_BASE_URL = 'https://api.open-meteo.com/v1/forecast';
const GEO_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';

// --- DOM Elements ---
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const geoBtn = document.getElementById('geo-btn');
const loader = document.getElementById('loader');
const initialLoader = document.getElementById('initial-loader');
const weatherDisplay = document.getElementById('weather-display');
const errorContainer = document.getElementById('error-container');
const errorMessage = document.getElementById('error-message');
const closeErrorBtn = document.getElementById('close-error');

// Weather Data Elements
const locationNameEl = document.getElementById('location-name');
const temperatureEl = document.getElementById('temperature');
const descriptionEl = document.getElementById('description');
const iconContainer = document.getElementById('weather-icon-container');
const feelsLikeEl = document.getElementById('feels-like');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('wind-speed');

// --- Weather Icon Mapping ---
const getWeatherInfo = (code) => {
    const icons = {
        clear: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
        cloudy: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19x"/><path d="M17.5 19c2.5 0 4.5-2 4.5-4.5 0-2.4-1.9-4.4-4.3-4.5-1.4-3.1-4.5-5-7.7-5-4.4 0-8 3.6-8 8 0 .1 0 .2.1.3C2.1 13.3 2 13.6 2 14c0 2.8 2.2 5 5 5h10.5z"/></svg>',
        rain: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.89c0-4 3.31-7.3 7.39-7.3a7.19 7.19 0 0 1 5.4 2.4c2.24.03 4.1 1.83 4.21 4.07a4.5 4.5 0 0 1-1 8.94H7a5 5 0 0 1-3-9.11Z"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/></svg>',
        snow: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.89c0-4 3.31-7.3 7.39-7.3a7.19 7.19 0 0 1 5.4 2.4c2.24.03 4.1 1.83 4.21 4.07a4.5 4.5 0 0 1-1 8.94H7a5 5 0 0 1-3-9.11Z"/><path d="m8 15 2 2"/><path d="m8 19 2-2"/><path d="m12 15 2 2"/><path d="m12 19 2-2"/><path d="m16 15 2 2"/><path d="m16 19 2-2"/></svg>',
        thunder: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.89c0-4 3.31-7.3 7.39-7.3a7.19 7.19 0 0 1 5.4 2.4c2.24.03 4.1 1.83 4.21 4.07a4.5 4.5 0 0 1-1 8.94H7a5 5 0 0 1-3-9.11Z"/><path d="m13 12-3 5h4l-3 5"/></svg>'
    };

    if (code === 0) return { description: 'Clear Sky', icon: icons.clear };
    if (code <= 3) return { description: 'Partly Cloudy', icon: icons.cloudy };
    if (code <= 48) return { description: 'Foggy', icon: icons.cloudy };
    if (code <= 55) return { description: 'Drizzle', icon: icons.rain };
    if (code <= 65) return { description: 'Rainy', icon: icons.rain };
    if (code <= 75) return { description: 'Snowy', icon: icons.snow };
    if (code <= 82) return { description: 'Rain Showers', icon: icons.rain };
    if (code >= 95) return { description: 'Thunderstorm', icon: icons.thunder };
    return { description: 'Cloudy', icon: icons.cloudy };
};

// --- Core Functions ---

const showError = (message) => {
    errorMessage.textContent = message;
    errorContainer.classList.remove('hidden');
    initialLoader.classList.add('hidden');
    loader.classList.add('hidden');
};

const hideError = () => {
    errorContainer.classList.add('hidden');
};

const fetchWeather = async (lat, lon, locationName) => {
    loader.classList.remove('hidden');
    hideError();

    try {
        const url = `${API_BASE_URL}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,wind_speed_10m,weather_code&wind_speed_unit=ms`;
        const response = await fetch(url);
        
        if (!response.ok) throw new Error('Weather data unavailable');
        
        const data = await response.json();
        const current = data.current;
        const { description, icon } = getWeatherInfo(current.weather_code);

        // Update UI
        locationNameEl.textContent = locationName;
        temperatureEl.textContent = `${Math.round(current.temperature_2m)}°`;
        descriptionEl.textContent = description;
        iconContainer.innerHTML = icon;
        feelsLikeEl.textContent = `${Math.round(current.apparent_temperature)}°`;
        humidityEl.textContent = `${current.relative_humidity_2m}%`;
        windSpeedEl.textContent = `${current.wind_speed_10m} m/s`;

        // Show display
        weatherDisplay.classList.remove('hidden');
        initialLoader.classList.add('hidden');
    } catch (err) {
        showError('Could not retrieve weather. Please try again.');
        console.error(err);
    } finally {
        loader.classList.add('hidden');
    }
};

const handleSearch = async (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (!query) return;

    loader.classList.remove('hidden');
    hideError();

    try {
        const geoUrl = `${GEO_BASE_URL}?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
        const response = await fetch(geoUrl);
        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            throw new Error('City not found. Check spelling.');
        }

        const { latitude, longitude, name, country } = data.results[0];
        await fetchWeather(latitude, longitude, `${name}, ${country}`);
        searchInput.value = '';
        searchInput.blur();
    } catch (err) {
        showError(err.message);
    } finally {
        loader.classList.add('hidden');
    }
};

const handleGeolocation = () => {
    if (!navigator.geolocation) {
        showError('Geolocation not supported by your browser');
        return;
    }

    initialLoader.classList.remove('hidden');
    weatherDisplay.classList.add('hidden');
    hideError();

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const { latitude, longitude } = position.coords;
            await fetchWeather(latitude, longitude, 'Current Location');
        },
        (err) => {
            showError('Location access denied. Please search manually.');
            console.warn('Geolocation error:', err);
        }
    );
};

// --- Event Listeners ---

searchForm.addEventListener('submit', handleSearch);
geoBtn.addEventListener('click', handleGeolocation);
closeErrorBtn.addEventListener('click', hideError);

// --- Initialization ---
window.addEventListener('load', handleGeolocation);
