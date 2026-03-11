// === TEST: Check if JavaScript is loading ===
console.log("✅ JavaScript file loaded successfully!");
alert("✅ JavaScript is working! Click OK to continue.");

// === CONFIGURATION ===
// 🔑 IMPORTANT: Replace with your actual API key from OpenWeatherMap
const API_KEY = '8df1baba745fc443a5bc6f36bb8536ab';  // <-- PUT YOUR API KEY HERE

// === DOM ELEMENTS - Get all HTML elements ===
console.log("Getting DOM elements...");

// City search elements
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');

// NEW: Pincode search elements
const pincodeInput = document.getElementById('pincodeInput');
const pincodeBtn = document.getElementById('pincodeBtn');

// Location button
const locationBtn = document.getElementById('locationBtn');

// UI elements
const loadingEl = document.getElementById('loading');
const weatherCard = document.getElementById('weatherCard');
const errorMessage = document.getElementById('errorMessage');

// Weather card elements
const cityNameEl = document.getElementById('cityName');
const dateEl = document.getElementById('date');
const weatherIcon = document.getElementById('weatherIcon');
const temperatureEl = document.getElementById('temperature');
const descriptionEl = document.getElementById('description');
const feelsLikeEl = document.getElementById('feelsLike');
const humidityEl = document.getElementById('humidity');
const windEl = document.getElementById('wind');
const pressureEl = document.getElementById('pressure');

// Check if all elements were found
console.log("All elements loaded:", 
    cityInput !== null && 
    searchBtn !== null && 
    pincodeInput !== null && 
    pincodeBtn !== null && 
    locationBtn !== null
);

// === EVENT LISTENERS - Make buttons work ===

// City search
searchBtn.addEventListener('click', function() {
    console.log("Search button clicked");
    searchCity();
});

cityInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        console.log("Enter pressed on city");
        searchCity();
    }
});

// NEW: Pincode search
pincodeBtn.addEventListener('click', function() {
    console.log("Pincode button clicked");
    getWeatherByPincode();
});

pincodeInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        console.log("Enter pressed on pincode");
        getWeatherByPincode();
    }
});

// Location button
locationBtn.addEventListener('click', function() {
    console.log("Location button clicked");
    getLocation();
});

// === MAIN FUNCTIONS ===

// Search for a city
function searchCity() {
    console.log("searchCity function called");
    
    const city = cityInput.value.trim();
    console.log("City entered:", city);
    
    if (city === '') {
        alert('Please enter a city name');
        return;
    }
    
    // Show loading spinner
    showLoading(true);
    hideError();
    
    // Convert city name to coordinates
    getCoordinatesFromCity(city);
}

// NEW: Get weather by pincode
async function getWeatherByPincode() {
    console.log("getWeatherByPincode function called");
    
    const pincode = pincodeInput.value.trim();
    const countryCode = 'IN'; // For India (change for other countries)
    
    console.log("Pincode entered:", pincode);
    
    if (pincode === '') {
        alert('Please enter a pincode');
        return;
    }
    
    if (pincode.length !== 6 || isNaN(pincode)) {
        alert('Please enter a valid 6-digit pincode');
        return;
    }
    
    showLoading(true);
    hideError();
    
    try {
        // Step 1: Get coordinates from pincode
        console.log("Fetching coordinates for pincode:", pincode);
        
        const geoUrl = `https://api.openweathermap.org/geo/1.0/zip?zip=${pincode},${countryCode}&appid=${API_KEY}`;
        console.log("Geo URL:", geoUrl);
        
        const geoResponse = await fetch(geoUrl);
        console.log("Geo response status:", geoResponse.status);
        
        if (!geoResponse.ok) {
            if (geoResponse.status === 404) {
                throw new Error('Pincode not found. Please check and try again.');
            } else {
                throw new Error('Failed to get location from pincode');
            }
        }
        
        const geoData = await geoResponse.json();
        console.log("Geocoding data:", geoData);
        
        // Update city input with the found city name (optional)
        cityInput.value = geoData.name;
        
        // Step 2: Get weather using coordinates
        await getWeatherData(geoData.lat, geoData.lon);
        
    } catch (error) {
        console.log('Pincode error:', error);
        showLoading(false);
        showError(error.message || 'Invalid pincode. Please check and try again.');
    }
}

// Get user's current location
function getLocation() {
    console.log("getLocation function called");
    
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser');
        return;
    }
    
    showLoading(true);
    hideError();
    
    navigator.geolocation.getCurrentPosition(
        // Success - got location
        function(position) {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            console.log('Got location - Lat:', lat, 'Lon:', lon);
            getWeatherData(lat, lon);
        },
        // Error - couldn't get location
        function(error) {
            console.log('Geolocation error:', error);
            showLoading(false);
            
            let errorMsg = 'Could not get your location. ';
            if (error.code === 1) {
                errorMsg += 'Please allow location access in your browser.';
            } else {
                errorMsg += 'Please try again.';
            }
            
            showError(errorMsg);
        }
    );
}

// Convert city name to coordinates
async function getCoordinatesFromCity(city) {
    console.log("Getting coordinates for:", city);
    
    try {
        const url = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`;
        console.log("Fetching from URL:", url);
        
        const response = await fetch(url);
        console.log("Response status:", response.status);
        
        if (!response.ok) {
            throw new Error('Failed to get coordinates');
        }
        
        const data = await response.json();
        console.log("Geocoding data:", data);
        
        if (data.length === 0) {
            throw new Error('City not found');
        }
        
        const { lat, lon, name, country } = data[0];
        console.log(`Found ${name}, ${country} at:`, lat, lon);
        
        // Update city input with proper name
        cityInput.value = name;
        
        // Get weather for these coordinates
        await getWeatherData(lat, lon);
        
    } catch (error) {
        console.log('Geocoding error:', error);
        showLoading(false);
        showError('City not found. Please check the name and try again.');
    }
}

// Get weather data from coordinates
async function getWeatherData(lat, lon) {
    console.log("Getting weather for coordinates:", lat, lon);
    
    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        console.log("Weather URL:", url);
        
        const response = await fetch(url);
        console.log("Weather API response status:", response.status);
        
        if (!response.ok) {
            throw new Error('Failed to get weather data');
        }
        
        const data = await response.json();
        console.log("Weather data received:", data);
        
        // Show the weather on screen
        displayWeather(data);
        
    } catch (error) {
        console.log('Weather API error:', error);
        showError('Failed to fetch weather data. Please try again.');
    } finally {
        showLoading(false);
    }
}

// Display weather on the page
function displayWeather(data) {
    console.log("Displaying weather data");
    
    // Get current date
    const now = new Date();
    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    
    // Update all the HTML elements with weather data
    cityNameEl.textContent = `${data.name}, ${data.sys.country}`;
    dateEl.textContent = now.toLocaleDateString('en-US', options);
    
    // Temperature (in Celsius)
    temperatureEl.textContent = `${Math.round(data.main.temp)}°C`;
    feelsLikeEl.textContent = `${Math.round(data.main.feels_like)}°C`;
    
    // Weather description
    descriptionEl.textContent = data.weather[0].description;
    
    // Humidity
    humidityEl.textContent = `${data.main.humidity}%`;
    
    // Wind speed (convert from m/s to km/h: multiply by 3.6)
    const windSpeedKmh = Math.round(data.wind.speed * 3.6);
    windEl.textContent = `${windSpeedKmh} km/h`;
    
    // Pressure
    pressureEl.textContent = `${data.main.pressure} hPa`;
    
    // Weather icon
    const iconCode = data.weather[0].icon;
    weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    weatherIcon.alt = data.weather[0].description;
    
    // Show the weather card (it was hidden before)
    weatherCard.classList.remove('hidden');
}

// === HELPER FUNCTIONS ===

function showLoading(show) {
    if (show) {
        loadingEl.classList.remove('hidden');
        weatherCard.classList.add('hidden');
        errorMessage.classList.add('hidden');
    } else {
        loadingEl.classList.add('hidden');
    }
}

function showError(message) {
    errorMessage.textContent = `❌ ${message}`;
    errorMessage.classList.remove('hidden');
    weatherCard.classList.add('hidden');
}

function hideError() {
    errorMessage.classList.add('hidden');
}

// === TEST ON PAGE LOAD ===
window.addEventListener('load', function() {
    console.log('🌤️ Weather app loaded successfully!');
    console.log('API Key (first 5 chars):', API_KEY.substring(0, 5) + '...');
    
    if (API_KEY === 'YOUR_API_KEY_HERE') {
        alert('⚠️ Please add your OpenWeatherMap API key in script1.js');
    }
});