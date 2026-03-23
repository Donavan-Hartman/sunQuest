import React, { useEffect, useState, useRef } from "react";
import "./dashboard.css";
import Confetti from "react-confetti";
import Weather from "../weather/weather";
import Places from "../places/places";

export default function Dashboard() {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [weeklyGoalMinutes, setWeeklyGoalMinutes] = useState(600);
  const [goalHours, setGoalHours] = useState(10);
  const [goalMinutes, setGoalMinutes] = useState(0);
  const [inputLocation, setInputLocation] = useState(
    localStorage.getItem("location") || "Cincinnati"
  );
  const [location, setLocation] = useState(
    localStorage.getItem("location") || "Cincinnati"
  );
  const [coords, setCoords] = useState(null);
  const [suggestions, setSuggestions] = useState([]);

  // Timer progress
  const weeklyMinutes = Math.floor(seconds / 60);
  const progressPercent = Math.min((weeklyMinutes / weeklyGoalMinutes) * 100, 100);
  const hasFiredConfetti = useRef(false);

  // Time formatting
  const formatMinutesToHours = (minutes) => {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hrs}h ${mins}m`;
  };

  const formatTime = () => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs}h ${mins}m ${secs}s`;
  };

  // Timer logic
  useEffect(() => {
    let interval = null;
    if (isRunning) {
      interval = setInterval(() => setSeconds((prev) => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  // Confetti effect
  useEffect(() => {
    if (progressPercent === 100 && !hasFiredConfetti.current) {
      hasFiredConfetti.current = true;
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);
    }
  }, [progressPercent]);

  // Update weekly goal
  const handleGoalUpdate = () => {
    const totalMinutes = goalHours * 60 + goalMinutes;
    setWeeklyGoalMinutes(totalMinutes);
  };

  const handleReset = () => {
    setSeconds(0);
    setIsRunning(false);
    setShowConfetti(false);
    hasFiredConfetti.current = false;
  };

  // ------------------------
  // Geoapify Autocomplete
  // ------------------------
  const handleLocationInput = async (e) => {
    const value = e.target.value;
    setInputLocation(value);

    if (!value) {
      setSuggestions([]);
      return;
    }

    try {
      const res = await fetch(
        `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(
          value
        )}&limit=5&apiKey=acbff5c1f6f2407f840d78cac72e7fed`
      );
      const data = await res.json();
      setSuggestions(data.features || []);
    } catch (err) {
      console.error("Autocomplete fetch error:", err);
    }
  };

  const handleSelectSuggestion = (feature) => {
    const { lat, lon, formatted } = feature.properties;

    setInputLocation(formatted);
    setLocation(formatted);
    setCoords({ lat, lon });
    setSuggestions([]);
    localStorage.setItem("location", formatted);
  };

  // Fallback geocode if user manually sets location without selecting suggestion
  useEffect(() => {
    const geocodeLocation = async () => {
      if (coords) return; // already have coords

      try {
        const res = await fetch(
          `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(
            location
          )}&limit=1&apiKey=acbff5c1f6f2407f840d78cac72e7fed`
        );
        const data = await res.json();
        if (data.features.length > 0) {
          const { lat, lon } = data.features[0].properties;
          setCoords({ lat, lon });
        }
      } catch (err) {
        console.error("Geocoding failed:", err);
      }
    };

    geocodeLocation();
  }, [location, coords]);

  return (
    <div className="dashboard">
      {showConfetti && (
        <Confetti recycle={false} numberOfPieces={300} gravity={0.25} />
      )}

      <h1>Outdoor Activity Dashboard</h1>

      {/* Timer Section */}
      <section className="card">
        <h2>Outdoor Time</h2>
        <div className="timer">{formatTime()}</div>
        <div className="buttons">
          <button onClick={() => setIsRunning(true)}>Start</button>
          <button onClick={() => setIsRunning(false)}>Pause</button>
        </div>
      </section>

      {/* Weather Section */}
      <section className="card">
        <h2>Current Weather</h2>
        <Weather lat={coords?.lat} lon={coords?.lon} location={location} />
        <div className="input" style={{ position: "relative" }}>
            <span>Set Location: </span>
            <br />
          <input
            className="input-field"
            type="text"
            value={inputLocation}
            onChange={handleLocationInput}
            placeholder="Enter City"
            onFocus={() => {
            const initialLocation = localStorage.getItem("location") || "Cincinnati";
            if (inputLocation === initialLocation) {
                setInputLocation("");
            }
        }}
    />

          {/* <button
            onClick={() => {
              setLocation(inputLocation);
              setCoords(null); // trigger geocode
              localStorage.setItem("location", inputLocation);
            }}
          >
            Set Location
          </button> */}

          {suggestions.length > 0 && (
            <ul className="suggestions-dropdown">
              {suggestions.map((sugg) => (
                <li
                  key={sugg.properties.place_id}
                  onClick={() => handleSelectSuggestion(sugg)}
                >
                  {sugg.properties.formatted}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Things To Do */}
      <section className="card">
        <h2>Things to Do in Your Area</h2>
        <Places lat={coords?.lat} lon={coords?.lon} />
      </section>

      {/* Goal Section */}
      <section className="card">
        <h2>Weekly Goal - {formatMinutesToHours(weeklyGoalMinutes)} outdoors</h2>
        <h3>Current - {formatMinutesToHours(weeklyMinutes)}</h3>
        <div className="goal-update">
          <label htmlFor="goal-hours">Hours: </label>
          <input
            id="goal-hours"
            type="number"
            value={goalHours}
            onChange={(e) => setGoalHours(parseInt(e.target.value, 10))}
          />
          <label htmlFor="goal-minutes">Minutes: </label>
          <input
            id="goal-minutes"
            type="number"
            value={goalMinutes}
            onChange={(e) => setGoalMinutes(parseInt(e.target.value, 10))}
          />
          <br />
          <button className="update-button" onClick={handleGoalUpdate}>Update Goal</button>
        </div>

        <div className="progress-bar">
          <div className="progress" style={{ width: `${progressPercent}%` }} />
        </div>

        {progressPercent === 100 && (
          <>
            <p className="goal-reached">🎉 Goal Reached! Amazing job!</p>
            <button className="reset-button" onClick={handleReset}>
              Reset Progress
            </button>
          </>
        )}
      </section>
    </div>
  );
}
