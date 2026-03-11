import cityConfig from "../../config/city.json";

function getWeatherDescription(code) {
  const weatherCodes = {
    0: "Ciel dégagé",
    1: "Plutôt dégagé",
    2: "Partiellement nuageux",
    3: "Couvert",
    45: "Brouillard",
    48: "Brouillard givrant",
    51: "Bruine légère",
    53: "Bruine modérée",
    55: "Bruine dense",
    56: "Bruine verglaçante légère",
    57: "Bruine verglaçante dense",
    61: "Pluie faible",
    63: "Pluie modérée",
    65: "Pluie forte",
    66: "Pluie verglaçante légère",
    67: "Pluie verglaçante forte",
    71: "Neige faible",
    73: "Neige modérée",
    75: "Neige forte",
    77: "Grains de neige",
    80: "Averses faibles",
    81: "Averses modérées",
    82: "Averses violentes",
    85: "Averses de neige faibles",
    86: "Averses de neige fortes",
    95: "Orage",
    96: "Orage avec grêle légère",
    99: "Orage avec grêle forte"
  };

  return weatherCodes[code] || "Temps inconnu";
}

function getOpenWeatherLikeIcon(code, isDay) {
  // On renvoie un code compatible avec l'affichage existant
  // si le composant utilise encore les icônes façon OpenWeather
  const day = isDay ? "d" : "n";

  if (code === 0) return `01${day}`;
  if ([1].includes(code)) return `02${day}`;
  if ([2].includes(code)) return `03${day}`;
 if ([3].includes(code)) return `04${day}`;
  if ([45, 48].includes(code)) return `50${day}`;
  if ([51, 53, 55, 56, 57].includes(code)) return `09${day}`;
  if ([61, 63, 65, 80, 81, 82].includes(code)) return `10${day}`;
  if ([66, 67, 71, 73, 75, 77, 85, 86].includes(code)) return `13${day}`;
  if ([95, 96, 99].includes(code)) return `11${day}`;

  return `01${day}`;
}

function mapOpenMeteoToOldFormat(data) {
  const weatherCode = data.current.weather_code;
  const isDay = data.current.is_day === 1;

  return {
    name: cityConfig.name,
    dt: Math.floor(new Date(data.current.time).getTime() / 1000),
    timezone: data.utc_offset_seconds,
    visibility: data.current.visibility ?? 10000,
    weather: [
      {
        id: weatherCode,
        main: getWeatherDescription(weatherCode),
        description: getWeatherDescription(weatherCode),
        icon: getOpenWeatherLikeIcon(weatherCode, isDay)
      }
    ],
    main: {
      temp: data.current.temperature_2m,
      feels_like: data.current.apparent_temperature,
      humidity: data.current.relative_humidity_2m
    },
    wind: {
      speed: data.current.wind_speed_10m,
      deg: data.current.wind_direction_10m
    },
    sys: {
      country: cityConfig.country,
      sunrise: Math.floor(new Date(data.daily.sunrise[0]).getTime() / 1000),
      sunset: Math.floor(new Date(data.daily.sunset[0]).getTime() / 1000)
    }
  };
}

export default async function handler(req, res) {
  try {
    const { latitude, longitude, timezone } = cityConfig;

    const url =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${latitude}` +
      `&longitude=${longitude}` +
      `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day,wind_speed_10m,wind_direction_10m,visibility` +
      `&daily=sunrise,sunset` +
      `&timezone=${encodeURIComponent(timezone)}`;

    const response = await fetch(url);

    if (!response.ok) {
      return res.status(response.status).json({
        message: "Erreur lors de la récupération des données météo"
      });
    }

    const data = await response.json();
    const mappedData = mapOpenMeteoToOldFormat(data);

    return res.status(200).json(mappedData);
  } catch (error) {
    return res.status(500).json({
      message: "Erreur serveur lors de l'appel à Open-Meteo"
    });
  }
}