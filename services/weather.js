import cityConfig from "../config/city.json";

export async function getWeather() {
  const {
    latitude,
    longitude,
    timezone,
    temperatureUnit,
    windSpeedUnit,
    name,
    country
  } = cityConfig;

  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${latitude}` +
    `&longitude=${longitude}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m` +
    `&daily=sunrise,sunset` +
    `&timezone=${encodeURIComponent(timezone)}` +
    `&temperature_unit=${temperatureUnit}` +
    `&wind_speed_unit=${windSpeedUnit}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Erreur lors de la récupération des données météo");
  }

  const data = await response.json();

  return {
    city: name,
    country,
    timezone,
    current: data.current,
    daily: data.daily
  };
}
export function mapWeatherData(data) {
  return {
    name: data.city,
    sys: {
      country: data.country,
      sunrise: data.daily?.sunrise?.[0] || null,
      sunset: data.daily?.sunset?.[0] || null
    },
    main: {
      temp: data.current?.temperature_2m ?? null,
      feels_like: data.current?.apparent_temperature ?? null,
      humidity: data.current?.relative_humidity_2m ?? null
    },
    wind: {
      speed: data.current?.wind_speed_10m ?? null,
      deg: data.current?.wind_direction_10m ?? null
    },
    weather: [
      {
        id: data.current?.weather_code ?? null,
        main: getWeatherLabel(data.current?.weather_code),
        description: getWeatherLabel(data.current?.weather_code)
      }
    ],
    isDay: data.current?.is_day ?? 1,
    timezone: data.timezone
  };
}

export function getWeatherLabel(code) {
  const codes = {
    0: "Ciel dégagé",
    1: "Plutôt dégagé",
    2: "Partiellement nuageux",
    3: "Couvert",
    45: "Brouillard",
    48: "Brouillard givrant",
    51: "Bruine légère",
    53: "Bruine modérée",
    55: "Bruine dense",
    61: "Pluie faible",
    63: "Pluie modérée",
    65: "Pluie forte",
    71: "Neige faible",
    73: "Neige modérée",
    75: "Neige forte",
    80: "Averses faibles",
    81: "Averses modérées",
    82: "Averses fortes",
    95: "Orage"
  };

  return codes[code] || "Temps inconnu";
}