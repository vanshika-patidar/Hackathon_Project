// Weather API configuration
const WEATHER_API_KEY = 'e1a07f10e7df6256850e296379a2ee92';

// Function to get current location
async function getCurrentLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is not supported by your browser'));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            position => resolve(position.coords),
            error => reject(error)
        );
    });
}

// Function to fetch weather data
async function fetchWeatherData() {
    try {
        const coords = await getCurrentLocation();
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${coords.latitude}&lon=${coords.longitude}&units=metric&appid=${WEATHER_API_KEY}`,
            {
                mode: 'cors',
                headers: {
                    'Accept': 'application/json'
                }
            }
        );
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to fetch weather data');
        }

        const data = await response.json();
        updateWeatherUI(data);
    } catch (error) {
        console.error('Error fetching weather data:', error);
        // If geolocation fails, fallback to Delhi
        fallbackToDefaultCity();
    }
}

// Fallback function to fetch weather for Delhi
async function fallbackToDefaultCity() {
    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=Delhi&units=metric&appid=${WEATHER_API_KEY}`,
            {
                mode: 'cors',
                headers: {
                    'Accept': 'application/json'
                }
            }
        );
        
        if (!response.ok) {
            throw new Error('Failed to fetch weather data');
        }

        const data = await response.json();
        updateWeatherUI(data);
    } catch (error) {
        console.error('Error in fallback:', error);
        displayError('Unable to fetch weather data');
    }
}

// Function to update the weather UI
function updateWeatherUI(data) {
    // Update location
    const locationElement = document.getElementById('location');
    if (locationElement) {
        locationElement.textContent = data.name;
    }

    // Update temperature
    const temperatureElement = document.getElementById('temperature');
    temperatureElement.textContent = `${Math.round(data.main.temp)}°C`;

    // Update weather condition
    const conditionElement = document.getElementById('weather-condition');
    conditionElement.textContent = data.weather[0].main;

    // Update humidity
    const humidityElement = document.getElementById('humidity');
    humidityElement.textContent = `${data.main.humidity}%`;

    // Update wind speed
    const windSpeedElement = document.getElementById('wind-speed');
    windSpeedElement.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`; // Convert m/s to km/h
}

// Function to display error message
function displayError(message = 'Error loading weather data') {
    const elements = ['temperature', 'weather-condition', 'humidity', 'wind-speed'];
    elements.forEach(id => {
        const element = document.getElementById(id);
        element.textContent = message;
    });
}

// Fetch weather data when the page loads
document.addEventListener('DOMContentLoaded', () => {
    fetchWeatherData();
    // Update weather data every 30 minutes
    setInterval(fetchWeatherData, 30 * 60 * 1000);
});