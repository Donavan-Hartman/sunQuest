// import { useEffect, useState } from "react";
// import loadingSpinner from "../images/loadingSpinner.gif";
// import "./weather.css";

// const Weather = ({ location }) => {
//   const [loading, setLoading] = useState(true);
//   const [weatherData, setWeatherData] = useState(null);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     if (!location) return;

//     setLoading(true);
//     setError(null);

//     fetch(
//         `http://localhost:3001/api/weather?city=${encodeURIComponent(location)}`
//       )      
//       .then((res) => res.json())
//       .then((data) => {
//         if (data.cod && Number(data.cod) !== 200) {
//           setError("City not found");
//           setWeatherData(null);
//         } else {
//           setWeatherData(data);
//         }
//       })
//       .catch(() => {
//         setError("Failed to fetch weather");
//       })
//       .finally(() => setLoading(false));
//   }, [location]);

//   // ✅ Loading state
//   if (loading) {
//     return (
//       <div className="loading-weather">
//         <p>Loading Current Weather…</p>
//         <img src={loadingSpinner} alt="loading" />
//       </div>
//     );
//   }

//   // ✅ Error state
//   if (error) {
//     return (
//       <div className="notFound">
//         <h1>{error}</h1>
//       </div>
//     );
//   }

//   // ✅ Safety guard
//   if (!weatherData?.weather || !weatherData?.main) return null;

//   return (
//     <div className="container">
//       <div id="result">
//         <h2>{weatherData.name}</h2>
//         <p className="desc">{weatherData.weather[0].description}</p>
//         <img
//           src={`https://openweathermap.org/img/w/${weatherData.weather[0].icon}.png`}
//           alt="weather icon"
//         />
//         <p className="curTemp">Current Temperature:</p>
//         <br />
//         <h1>{Math.round(weatherData.main.temp)}&#176;</h1>
//         <br />
//         <div className="temp-container">
//           <div>
//             <h4 className="title">high</h4>
//             <h4 className="temp">{Math.round(weatherData.main.temp_max)}&#176;</h4>
//           </div>
//           <p className="lineBorder"></p>
//           <div>
//             <h4 className="title">low</h4>
//             <h4 className="temp">{Math.round(weatherData.main.temp_min)}&#176;</h4>
//           </div>
//           <p className="lineBorder"></p>
//           <div>
//             <h4 className="title">feels like</h4>
//             <h4 className="temp">{Math.round(weatherData.main.feels_like)}&#176;</h4>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Weather;

import { useEffect, useState } from "react";
import loadingSpinner from "../images/loadingSpinner.gif";
import "./weather.css";

const Weather = ({ lat, lon, location }) => {
  const [loading, setLoading] = useState(true);
  const [weatherData, setWeatherData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Need either coords OR a city
    if ((!lat || !lon) && !location) return;

    setLoading(true);
    setError(null);

    // Prefer coordinates if available
    const query =
      lat && lon
        ? `lat=${lat}&lon=${lon}`
        : `city=${encodeURIComponent(location)}`;

    fetch(`http://localhost:3001/api/weather?${query}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.cod && Number(data.cod) !== 200) {
          setError("Weather not found");
          setWeatherData(null);
        } else {
          setWeatherData(data);
        }
      })
      .catch(() => {
        setError("Failed to fetch weather");
      })
      .finally(() => setLoading(false));
  }, [lat, lon, location]);

  // 🔄 Loading
  if (loading) {
    return (
      <div className="loading-weather">
        <p>Loading Current Weather…</p>
        <img src={loadingSpinner} alt="loading" />
      </div>
    );
  }

  // ❌ Error
  if (error) {
    return (
      <div className="notFound">
        <h1>{error}</h1>
      </div>
    );
  }

  // 🛡 Safety guard
  if (!weatherData?.weather || !weatherData?.main) return null;

  return (
    <div className="container">
      <div id="result">
        <h2>{weatherData.name}</h2>

        <p className="desc">{weatherData.weather[0].description}</p>

        <img
          src={`https://openweathermap.org/img/w/${weatherData.weather[0].icon}.png`}
          alt="weather icon"
        />

        <p className="curTemp">Current Temperature:</p>
        <h1>{Math.round(weatherData.main.temp)}&#176;</h1>

        <div className="temp-container">
          <div>
            <h4 className="title">high</h4>
            <h4 className="temp">
              {Math.round(weatherData.main.temp_max)}&#176;
            </h4>
          </div>

          <div>
            <h4 className="title">low</h4>
            <h4 className="temp">
              {Math.round(weatherData.main.temp_min)}&#176;
            </h4>
          </div>

          <div>
            <h4 className="title">feels like</h4>
            <h4 className="temp">
              {Math.round(weatherData.main.feels_like)}&#176;
            </h4>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Weather;
