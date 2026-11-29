/* =====================================================
   ATMOS - PROFESSIONAL WEATHER APPLICATION
   Live Weather | City Search | GPS | Forecast | SVG Icons
===================================================== */


/* =====================================================
   1. API CONFIGURATION
===================================================== */

const WEATHER_API =
    "https://api.open-meteo.com/v1/forecast";

const GEO_API =
    "https://geocoding-api.open-meteo.com/v1/search";


// Primary and backup image servers

const ICON_BASES = [
    "https://cdn.jsdelivr.net/gh/basmilius/weather-icons@2.0.0/production/fill/all/",
    "https://unpkg.com/@bybas/weather-icons@2.0.0/production/fill/all/"
];


// Default fallback icon

const FALLBACK_ICON =
    "https://cdn.jsdelivr.net/gh/basmilius/weather-icons@2.0.0/production/fill/all/not-available.svg";


/* =====================================================
   2. HTML ELEMENTS
===================================================== */

const searchForm = document.getElementById("searchForm");

const cityInput = document.getElementById("cityInput");

const searchBtn = document.getElementById("searchBtn");

const locationBtn = document.getElementById("locationBtn");

const message = document.getElementById("message");

const weatherHero = document.getElementById("weatherHero");

const weatherIcon = document.getElementById("weatherIcon");


/* =====================================================
   3. APPLICATION VARIABLES
===================================================== */

let currentTimezone = "Asia/Kolkata";

let activeRequest = null;


/* =====================================================
   4. WEATHER CONDITION DATABASE
===================================================== */

function getWeatherInfo(code, isDay = true) {

    const conditions = {

        0: {
            text: "Clear Sky",
            icon: isDay ? "clear-day" : "clear-night",
            theme: "sunny"
        },

        1: {
            text: "Mainly Clear",
            icon: isDay ? "clear-day" : "clear-night",
            theme: "sunny"
        },

        2: {
            text: "Partly Cloudy",
            icon: isDay
                ? "partly-cloudy-day"
                : "partly-cloudy-night",
            theme: "cloudy"
        },

        3: {
            text: "Overcast",
            icon: "overcast",
            theme: "cloudy"
        },

        45: {
            text: "Foggy",
            icon: "fog",
            theme: "cloudy"
        },

        48: {
            text: "Rime Fog",
            icon: "fog",
            theme: "cloudy"
        },

        51: {
            text: "Light Drizzle",
            icon: "drizzle",
            theme: "rainy"
        },

        53: {
            text: "Moderate Drizzle",
            icon: "drizzle",
            theme: "rainy"
        },

        55: {
            text: "Heavy Drizzle",
            icon: "drizzle",
            theme: "rainy"
        },

        56: {
            text: "Freezing Drizzle",
            icon: "sleet",
            theme: "rainy"
        },

        57: {
            text: "Freezing Drizzle",
            icon: "sleet",
            theme: "rainy"
        },

        61: {
            text: "Light Rain",
            icon: "rain",
            theme: "rainy"
        },

        63: {
            text: "Moderate Rain",
            icon: "rain",
            theme: "rainy"
        },

        65: {
            text: "Heavy Rain",
            icon: "rain",
            theme: "rainy"
        },

        66: {
            text: "Freezing Rain",
            icon: "sleet",
            theme: "rainy"
        },

        67: {
            text: "Heavy Freezing Rain",
            icon: "sleet",
            theme: "rainy"
        },

        71: {
            text: "Light Snow",
            icon: "snow",
            theme: "snowy"
        },

        73: {
            text: "Moderate Snow",
            icon: "snow",
            theme: "snowy"
        },

        75: {
            text: "Heavy Snow",
            icon: "snow",
            theme: "snowy"
        },

        77: {
            text: "Snow Grains",
            icon: "snow",
            theme: "snowy"
        },

        80: {
            text: "Rain Showers",
            icon: "rain",
            theme: "rainy"
        },

        81: {
            text: "Moderate Rain Showers",
            icon: "rain",
            theme: "rainy"
        },

        82: {
            text: "Heavy Rain Showers",
            icon: "rain",
            theme: "rainy"
        },

        85: {
            text: "Snow Showers",
            icon: "snow",
            theme: "snowy"
        },

        86: {
            text: "Heavy Snow Showers",
            icon: "snow",
            theme: "snowy"
        },

        95: {
            text: "Thunderstorm",
            icon: "thunderstorms",
            theme: "stormy"
        },

        96: {
            text: "Thunderstorm with Hail",
            icon: "thunderstorms-rain",
            theme: "stormy"
        },

        99: {
            text: "Heavy Thunderstorm",
            icon: "thunderstorms-rain",
            theme: "stormy"
        }

    };

    return conditions[code] || {
        text: "Weather Unavailable",
        icon: "not-available",
        theme: "cloudy"
    };

}


/* =====================================================
   5. PROFESSIONAL WEATHER IMAGE LOADER
===================================================== */

function loadWeatherImage(img, iconName, description) {

    if (!img) return;

    // Reset previous image error handler

    img.onerror = null;

    img.alt = description || "Weather condition";

    img.style.display = "block";

    let attempt = 0;

    function tryNextImage() {

        if (attempt < ICON_BASES.length) {

            const imageURL =
                ICON_BASES[attempt] + iconName + ".svg";

            attempt++;

            img.src = imageURL;

        } else {

            // Last backup image

            img.onerror = null;

            img.src = FALLBACK_ICON;

        }

    }

    // If the image fails, try the backup server

    img.onerror = function () {

        tryNextImage();

    };

    // Load the first image

    tryNextImage();

}


/* =====================================================
   6. DATE AND TIME FORMATTING
===================================================== */

function formatTime(dateString) {

    return new Intl.DateTimeFormat("en-IN", {

        hour: "numeric",

        minute: "2-digit",

        hour12: true,

        timeZone: currentTimezone

    }).format(new Date(dateString));

}


function formatDay(dateString) {

    return new Intl.DateTimeFormat("en-IN", {

        weekday: "long",

        timeZone: currentTimezone

    }).format(new Date(dateString + "T12:00:00Z"));

}


/* =====================================================
   7. MESSAGE DISPLAY
===================================================== */

function showMessage(text, type = "") {

    message.textContent = text;

    message.className = "message " + type;

}


/* =====================================================
   8. CITY SEARCH USING GEOCODING API
===================================================== */

async function searchCity(city) {

    if (!city.trim()) {

        showMessage("Please enter a city name.");

        return;

    }

    try {

        showMessage("Searching for location...", "loading");

        searchBtn.disabled = true;

        const url =
            `${GEO_API}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const response = await fetch(url);

        if (!response.ok) {

            throw new Error("Location search failed.");

        }

        const data = await response.json();

        if (!data.results || data.results.length === 0) {

            throw new Error(
                "City not found. Please try another city."
            );

        }

        const place = data.results[0];

        await getWeather(

            place.latitude,

            place.longitude,

            place.name,

            place.country

        );

    }

    catch (error) {

        showMessage(error.message);

    }

    finally {

        searchBtn.disabled = false;

    }

}


/* =====================================================
   9. FETCH WEATHER FROM OPEN-METEO API
===================================================== */

async function getWeather(latitude, longitude, city, country) {

    try {

        // Cancel an older request if another search is made

        if (activeRequest) {

            activeRequest.abort();

        }

        activeRequest = new AbortController();

        showMessage("Fetching live weather data...", "loading");

        const params = new URLSearchParams({

            latitude: latitude,

            longitude: longitude,

            current:
                "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m",

            hourly:
                "temperature_2m,weather_code,visibility,is_day",

            daily:
                "weather_code,temperature_2m_max,temperature_2m_min,uv_index_max",

            timezone: "auto",

            forecast_days: 5

        });


        const response = await fetch(

            `${WEATHER_API}?${params.toString()}`,

            {
                signal: activeRequest.signal
            }

        );

        if (!response.ok) {

            throw new Error(
                "Unable to retrieve weather information."
            );

        }

        const data = await response.json();

        if (!data.current || !data.daily || !data.hourly) {

            throw new Error("Weather data is incomplete.");

        }

        currentTimezone = data.timezone;

        updateWeather(data, city, country);

        showMessage("");

    }

    catch (error) {

        if (error.name === "AbortError") {
            return;
        }

        showMessage(error.message);

    }

}


/* =====================================================
   10. UPDATE MAIN WEATHER DASHBOARD
===================================================== */

function updateWeather(data, city, country) {

    const current = data.current;

    const daily = data.daily;

    const hourly = data.hourly;


    // Get the correct weather condition

    const condition = getWeatherInfo(

        current.weather_code,

        current.is_day === 1

    );


    // LOCATION

    document.getElementById("cityName").textContent =
        city;

    document.getElementById("countryName").textContent =
        country;


    // CURRENT DATE

    document.getElementById("currentDate").textContent =

        new Intl.DateTimeFormat("en-IN", {

            weekday: "long",

            day: "numeric",

            month: "long",

            year: "numeric",

            timeZone: currentTimezone

        }).format(new Date(current.time));


    // TEMPERATURE

    document.getElementById("temperature").textContent =

        `${Math.round(current.temperature_2m)}°`;


    // FEELS LIKE

    document.getElementById("feelsLike").textContent =

        `${Math.round(current.apparent_temperature)}°`;


    // WEATHER DESCRIPTION

    document.getElementById("weatherDescription").textContent =

        condition.text;


    // WEATHER IMAGE WITH AUTOMATIC BACKUP

    loadWeatherImage(

        weatherIcon,

        condition.icon,

        condition.text

    );


    // DYNAMIC WEATHER BACKGROUND

    weatherHero.className =

        `weather-hero ${condition.theme}`;


    // MAXIMUM TEMPERATURE

    document.getElementById("maxTemp").textContent =

        `${Math.round(daily.temperature_2m_max[0])}°`;


    // MINIMUM TEMPERATURE

    document.getElementById("minTemp").textContent =

        `${Math.round(daily.temperature_2m_min[0])}°`;


    // LAST UPDATED

    document.getElementById("updatedTime").textContent =

        formatTime(current.time);


    // UPDATE ALL WEATHER SECTIONS

    updateHighlights(current, daily, hourly);

    updateHourlyForecast(hourly, current.time);

    updateDailyForecast(daily);

}


/* =====================================================
   11. WEATHER HIGHLIGHTS
===================================================== */

function updateHighlights(current, daily, hourly) {


    // HUMIDITY

    const humidity = current.relative_humidity_2m;

    document.getElementById("humidity").textContent =

        `${humidity}%`;

    document.getElementById("humidityBar").style.width =

        `${humidity}%`;


    // WIND SPEED

    document.getElementById("windSpeed").innerHTML =

        `${Math.round(current.wind_speed_10m)} <small>km/h</small>`;


    // WIND DIRECTION

    const directions = [

        "N", "NE", "E", "SE",

        "S", "SW", "W", "NW"

    ];

    const directionIndex = Math.round(

        current.wind_direction_10m / 45

    ) % 8;

    document.getElementById("windDirection").textContent =

        `Direction: ${directions[directionIndex]}`;


    // UV INDEX

    const uv = daily.uv_index_max[0] ?? 0;

    document.getElementById("uvIndex").textContent =

        Number(uv).toFixed(1);

    document.getElementById("uvBar").style.width =

        `${Math.min(uv / 11 * 100, 100)}%`;


    let uvText = "Low";

    if (uv >= 3 && uv < 6) {

        uvText = "Moderate";

    }

    else if (uv >= 6 && uv < 8) {

        uvText = "High";

    }

    else if (uv >= 8 && uv < 11) {

        uvText = "Very High";

    }

    else if (uv >= 11) {

        uvText = "Extreme";

    }

    document.getElementById("uvDescription").textContent =

        `UV exposure: ${uvText}`;


    // VISIBILITY

    const currentTime = new Date(current.time).getTime();

    let closestIndex = 0;

    let smallestDifference = Infinity;


    hourly.time.forEach((time, index) => {

        const difference = Math.abs(

            new Date(time).getTime() - currentTime

        );

        if (difference < smallestDifference) {

            smallestDifference = difference;

            closestIndex = index;

        }

    });


    const visibilityKm =

        hourly.visibility[closestIndex] / 1000;


    document.getElementById("visibility").innerHTML =

        `${visibilityKm.toFixed(1)} <small>km</small>`;

}


/* =====================================================
   12. HOURLY FORECAST
===================================================== */

function updateHourlyForecast(hourly, currentTime) {

    const container =

        document.getElementById("hourlyForecast");


    container.innerHTML = "";


    const now = new Date(currentTime).getTime();


    // Find the next available forecast hour

    let startIndex = hourly.time.findIndex(time => {

        return new Date(time).getTime() >= now;

    });


    if (startIndex === -1) {

        startIndex = 0;

    }


    // Display the next six hours

    for (

        let i = startIndex;

        i < startIndex + 6;

        i++

    ) {

        if (i >= hourly.time.length) break;


        const time = hourly.time[i];

        const temperature =

            Math.round(hourly.temperature_2m[i]);


        const code = hourly.weather_code[i];

        const isDay = hourly.is_day[i] === 1;


        const condition = getWeatherInfo(code, isDay);


        // Create forecast card

        const card = document.createElement("article");

        card.className = "hour-card";


        // Create time element

        const timeElement = document.createElement("p");

        timeElement.textContent =

            i === startIndex ? "Now" : formatTime(time);


        // Create weather image

        const img = document.createElement("img");

        img.alt = condition.text;

        loadWeatherImage(

            img,

            condition.icon,

            condition.text

        );


        // Create temperature element

        const temperatureElement = document.createElement("h3");

        temperatureElement.textContent = `${temperature}°`;


        card.appendChild(timeElement);

        card.appendChild(img);

        card.appendChild(temperatureElement);


        container.appendChild(card);

    }

}


/* =====================================================
   13. FIVE-DAY FORECAST
===================================================== */

function updateDailyForecast(daily) {

    const container =

        document.getElementById("dailyForecast");


    container.innerHTML = "";


    for (let i = 0; i < daily.time.length; i++) {


        const date = daily.time[i];

        const max = Math.round(

            daily.temperature_2m_max[i]

        );

        const min = Math.round(

            daily.temperature_2m_min[i]

        );


        const condition = getWeatherInfo(

            daily.weather_code[i],

            true

        );


        const dayName = i === 0

            ? "Today"

            : formatDay(date);


        // CREATE DAILY CARD

        const card = document.createElement("article");

        card.className = "day-card";


        // DAY NAME

        const dayElement = document.createElement("div");

        dayElement.className = "day-name";

        dayElement.textContent = dayName;


        // WEATHER ICON AND DESCRIPTION

        const weatherElement = document.createElement("div");

        weatherElement.className = "day-weather";


        const img = document.createElement("img");

        img.alt = condition.text;


        loadWeatherImage(

            img,

            condition.icon,

            condition.text

        );


        const description = document.createElement("span");

        description.textContent = condition.text;


        weatherElement.appendChild(img);

        weatherElement.appendChild(description);


        // TEMPERATURE

        const temperatureElement = document.createElement("div");

        temperatureElement.className = "day-temp";


        temperatureElement.innerHTML =

            `${max}° <span>${min}°</span>`;


        // ADD ELEMENTS

        card.appendChild(dayElement);

        card.appendChild(weatherElement);

        card.appendChild(temperatureElement);


        container.appendChild(card);

    }

}


/* =====================================================
   14. SEARCH FORM EVENT
===================================================== */

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    searchCity(city);

});


/* =====================================================
   15. CURRENT LOCATION / GPS
===================================================== */

locationBtn.addEventListener("click", function() {


    if (!navigator.geolocation) {

        showMessage(

            "Geolocation is not supported by your browser."

        );

        return;

    }


    showMessage(

        "Detecting your current location...",

        "loading"

    );


    navigator.geolocation.getCurrentPosition(

        function(position) {


            const latitude =

                position.coords.latitude;


            const longitude =

                position.coords.longitude;


            getWeather(

                latitude,

                longitude,

                "Your Location",

                "GPS Location"

            );

        },


        function(error) {


            let errorText =

                "Unable to detect your location.";


            if (error.code === 1) {

                errorText =

                    "Please allow location permission.";

            }

            else if (error.code === 2) {

                errorText =

                    "Your location is unavailable.";

            }

            else if (error.code === 3) {

                errorText =

                    "Location request timed out.";

            }


            showMessage(errorText);

        },


        {

            enableHighAccuracy: true,

            timeout: 10000,

            maximumAge: 300000

        }

    );

});


/* =====================================================
   16. INITIALIZE WEATHER APPLICATION
===================================================== */

// Load Mumbai weather when the website opens

getWeather(

    19.0760,

    72.8777,

    "Mumbai",

    "India"

);