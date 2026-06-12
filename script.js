async function searchCity() {

    const city =
        document.getElementById("city").value || "Kolkata";

    try {

        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
        );

        const geoData = await geoResponse.json();

        if (!geoData.results) {
            alert("City not found");
            return;
        }

        const location = geoData.results[0];

        const lat = location.latitude;
        const lon = location.longitude;

        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`
        );

        const data = await weatherResponse.json();

        document.getElementById("cityName").innerText =
            `${location.name}, ${location.country}`;

        document.getElementById("temp").innerText =
            `${data.current.temperature_2m}°C`;

        document.getElementById("humidity").innerText =
            `${data.current.relative_humidity_2m}%`;

        document.getElementById("wind").innerText =
            `${data.current.wind_speed_10m} km/h`;

        updateWeather(data.current.weather_code);

        generateForecast(data.daily);

    }
    catch (error) {

        console.error(error);

        alert("Unable to load weather.");
    }
}

function updateWeather(code) {

    let condition = "";
    let icon = "";

    if (code === 0) {
        condition = "Clear Sky";
        icon = "☀️";
    }
    else if ([1, 2, 3].includes(code)) {
        condition = "Partly Cloudy";
        icon = "⛅";
    }
    else if ([45, 48].includes(code)) {
        condition = "Fog";
        icon = "🌫️";
    }
    else if ([51, 53, 55, 61, 63, 65].includes(code)) {
        condition = "Rain";
        icon = "🌧️";
    }
    else if ([71, 73, 75].includes(code)) {
        condition = "Snow";
        icon = "❄️";
    }
    else {
        condition = "Weather Update";
        icon = "🌤️";
    }

    document.getElementById("condition").innerText =
        condition;

    document.querySelector(".sun").innerText =
        icon;
}

function generateForecast(daily) {

    const forecast =
        document.getElementById("forecast");

    forecast.innerHTML = "";

    for (let i = 0; i < daily.time.length; i++) {

        const date =
            new Date(daily.time[i]);

        const card =
            document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${date.toDateString()}</h3>

            <p>⬆ Max:
                ${daily.temperature_2m_max[i]}°C
            </p>

            <p>⬇ Min:
                ${daily.temperature_2m_min[i]}°C
            </p>
        `;

        forecast.appendChild(card);
    }
}

window.onload = () => {

    searchCity();

    // Auto refresh every 30 mins
    setInterval(searchCity, 1800000);
};