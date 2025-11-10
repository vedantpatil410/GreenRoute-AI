// server/src/utils/weather.js
import axios from "axios";

// Map Open-Meteo weather codes -> readable text
const WEATHER_CODE_MAP = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  56: "Freezing drizzle",
  57: "Dense freezing drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  66: "Freezing rain",
  67: "Heavy freezing rain",
  71: "Slight snow fall",
  73: "Moderate snow fall",
  75: "Heavy snow fall",
  77: "Snow grains",
  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  85: "Slight snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with slight hail",
  99: "Thunderstorm with heavy hail"
};

export const getWeatherAt = async ({ lat, lon }) => {
  try {
    const url = "https://api.open-meteo.com/v1/forecast";

    const { data } = await axios.get(url, {
      params: {
        latitude: lat,
        longitude: lon,
        current_weather: true,
        timezone: "auto"
      }
    });

    const cw = data.current_weather;
    if (!cw) {
      return { temp_c: null, condition: "N/A" };
    }

    const temp_c = cw.temperature;          // already in °C
    const code = cw.weathercode;
    const condition = WEATHER_CODE_MAP[code] || "Unknown";

    return { temp_c, condition };
  } catch (e) {
    console.error("WEATHER ERROR (Open-Meteo):", e.response?.data || e.message);
    // Do not break route planning if weather fails
    return { temp_c: null, condition: "N/A" };
  }
};
