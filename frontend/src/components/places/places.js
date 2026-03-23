import React, { useEffect, useState } from "react";

// Emoji matcher for Geoapify categories
const getEmojiForCategory = (categories = []) => {
  if (!Array.isArray(categories)) return "📍";

  if (categories.some((c) => c.includes("playground"))) return "🛝";
  if (categories.some((c) => c === "leisure.park")) return "🌳";
  if (categories.some((c) => c === "national_park")) return "🏞️";
  if (categories.some((c) => c.includes("water_park"))) return "💦";
  if (categories.some((c) => c.includes("activity_park"))) return "🎢";
  if (categories.some((c) => c.includes("zoo"))) return "🦁";
  if (categories.some((c) => c.includes("beach"))) return "🏝️";

  return "📍";
};

function Parks({ lat, lon }) {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!lat || !lon) return;

    const fetchPlaces = async () => {
      setLoading(true);
      setError(null);

      try {
        const categories = encodeURIComponent(
          "leisure.playground," +
            "leisure.park," +
            "national_park," +
            "entertainment.activity_park," +
            "entertainment.water_park," +
            "entertainment.zoo," +
            "beach"
        );

        const response = await fetch(
          "https://api.geoapify.com/v2/places?" +
            `categories=${categories}` +
            `&filter=circle:${lon},${lat},15000` +
            `&bias=proximity:${lon},${lat}` +
            "&limit=30" +
            "&apiKey=acbff5c1f6f2407f840d78cac72e7fed"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch places");
        }

        const data = await response.json();

        const cleanedPlaces = (data.features || [])
          .filter((p) => p.properties?.name)
          .map((p) => ({
            id: p.properties.place_id,
            name: p.properties.name,
            categories: p.properties.categories || [],
            distance: Math.round(p.properties.distance),
            address: p.properties.formatted,
          }));

        setPlaces(cleanedPlaces);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPlaces();
  }, [lat, lon]);

  if (!lat || !lon) return <p>Set a location to see nearby places 🌍</p>;
  if (loading) return <p>Loading nearby places… 🌳</p>;
  if (error) return <p>Error: {error}</p>;
  if (places.length === 0) return <p>No places found nearby.</p>;

  return (
    <div>
      <h3>Nearby Outdoor & Fun Places 🌿</h3>

      <ul>
        {places.map((place) => (
          <ul key={place.id} style={{ marginBottom: "12px" }}>
            <strong>
              {getEmojiForCategory(place.categories)} {place.name}
            </strong>
            <br />
            <small>{place.address}</small>
          </ul>
        ))}
      </ul>
    </div>
  );
}

export default Parks;
