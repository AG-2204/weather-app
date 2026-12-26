const form = document.getElementById("search-form");
const input = document.getElementById("city-input");
const message = document.getElementById("message");
const card = document.getElementById("weather-card");

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

// Open-Meteo weather codes
function describe(code) {
  if (code === 0) return ["Clear sky", "☀️"];
  if (code <= 3) return ["Partly cloudy", "⛅"];
  if (code <= 48) return ["Fog", "🌫️"];
  if (code <= 67) return ["Rain or drizzle", "🌧️"];
  if (code <= 77) return ["Snow", "❄️"];
  if (code <= 82) return ["Rain showers", "🌦️"];
  if (code <= 86) return ["Snow showers", "🌨️"];
  return ["Thunderstorm", "⛈️"];
}

async function getJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Request failed");
  return response.json();
}

async function findCity(name) {
  const data = await getJSON(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1`
  );
  return data.results?.[0];
}

async function showWeather(latitude, longitude, label) {
  const data = await getJSON(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`
  );
  const now = data.current;
  const [condition, icon] = describe(now.weather_code);

  setText("place", label);
  setText("icon", icon);
  setText("temperature", `${Math.round(now.temperature_2m)}°C`);
  setText("condition", condition);
  setText("humidity", `${now.relative_humidity_2m}%`);
  setText("wind", `${now.wind_speed_10m} km/h`);

  card.hidden = false;
  message.textContent = "";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = input.value.trim();
  if (!name) return;

  card.hidden = true;
  message.textContent = "Loading…";

  try {
    const city = await findCity(name);
    if (!city) {
      message.textContent = "City not found. Check the spelling and try again.";
      return;
    }
    const label = [city.name, city.country].filter(Boolean).join(", ");
    await showWeather(city.latitude, city.longitude, label);
  } catch (error) {
    message.textContent = "Couldn't load the weather. Check your internet and try again.";
  }
});
