import { useState, useEffect } from "react";
import { MainCard } from "../components/MainCard";
import { ContentBox } from "../components/ContentBox";
import { Header } from "../components/Header";
import { DateAndTime } from "../components/DateAndTime";
import { MetricsBox } from "../components/MetricsBox";
import { UnitSwitch } from "../components/UnitSwitch";
import { LoadingScreen } from "../components/LoadingScreen";
import { ErrorScreen } from "../components/ErrorScreen";
import styles from "../styles/Home.module.css";

export default function App() {
  const [weatherData, setWeatherData] = useState(null);
  const [unitSystem, setUnitSystem] = useState("metric");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadWeather = async () => {
    try {
      setErrorMessage("");

      const res = await fetch("/api/data");
      const data = await res.json();

      if (!res.ok || data.message) {
        throw new Error(data.message || "Erreur de chargement");
      }

      setWeatherData(data);
    } catch (error) {
      setErrorMessage("Impossible de charger la météo");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWeather();

    const intervalId = setInterval(() => {
      loadWeather();
    }, 60 * 60 * 1000); // 1 heure

    return () => clearInterval(intervalId);
  }, []);

  const changeSystem = () => {
    setUnitSystem((prev) => (prev === "metric" ? "imperial" : "metric"));
  };

  if (loading) {
    return <LoadingScreen loadingMessage="Chargement de la météo..." />;
  }

  if (errorMessage) {
    return <ErrorScreen errorMessage={errorMessage} />;
  }

  return (
    weatherData && (
      <div className={styles.container}>
        <ContentBox>
          <Header>Météo transport</Header>

          <MainCard
            city={weatherData.name}
            country={weatherData.sys.country}
            description={weatherData.weather[0].description}
            iconName={weatherData.weather[0].icon}
            unitSystem={unitSystem}
            weatherData={weatherData}
          />

          <DateAndTime weatherData={weatherData} unitSystem={unitSystem} />

          <MetricsBox weatherData={weatherData} unitSystem={unitSystem} />

          <UnitSwitch onClick={changeSystem} unitSystem={unitSystem} />
        </ContentBox>
      </div>
    )
  );
}