// client/src/App.jsx
import { useState, useEffect } from "react";
import RouteMap from "./components/Map.jsx";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

export default function App() {
  const [user, setUser] = useState(null);

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");

  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [line, setLine] = useState(null);
  const [weather, setWeather] = useState(null);

  const [stats, setStats] = useState({ trips: 0, co2: 0 });

  useEffect(() => {
    const savedUser = localStorage.getItem("gr_user");
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  // -------- AUTH --------
  const handleRegister = async (e) => {
    e.preventDefault();
    const name = e.target.name.value;
    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");
      alert("Registered successfully. Please login.");
      e.target.reset();
    } catch (err) {
      alert(err.message);
      console.error(err);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login failed");
      setUser(data.user);
      localStorage.setItem("gr_user", JSON.stringify(data.user));
      e.target.reset();
    } catch (err) {
      alert(err.message);
      console.error(err);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("gr_user");
  };

  // -------- PLAN ROUTE --------
  const planRoute = async () => {
    if (!origin || !destination) {
      alert("Enter origin and destination");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/routes/plan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ origin, destination, mode: "driving" })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `Plan failed: ${res.status}`);

      setResults(data.results || []);
      setSelected(null);
      setLine(null);
      setWeather(null);

      if (data.results && data.results.length > 0) {
        setSelected(0);
        setLine(data.results[0].geometry);
        setWeather(data.results[0].weather || null);
      }
    } catch (err) {
      alert(err.message);
      console.error(err);
    }
  };

  // -------- SAVE ROUTE (CREATE) --------
  const saveSelected = async () => {
    if (selected == null) {
      alert("Select a route first");
      return;
    }

    const item = results[selected];

    try {
      const res = await fetch(`${API_BASE}/api/routes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          origin,
          destination,
          mode: "driving",
          distance_km: item.distance_km,
          duration_min: item.duration_min,
          co2_g: item.co2_g,
          weather: item.weather,
          geometry: item.geometry
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Save failed");
      alert("Route saved");
    } catch (err) {
      alert(err.message);
      console.error(err);
    }
  };

  // -------- UPDATE + DELETE HELPERS --------
  const updateRoute = async (id, updates) => {
    try {
      const res = await fetch(`${API_BASE}/api/routes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Update failed");

      await loadHistory();
      alert("Route updated successfully");
    } catch (err) {
      alert(err.message);
      console.error(err);
    }
  };

  const deleteRoute = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/api/routes/${id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Delete failed");

      await loadHistory();
      alert("Route deleted successfully");
    } catch (err) {
      alert(err.message);
      console.error(err);
    }
  };

  // -------- LOAD HISTORY (READ ALL) --------
  const loadHistory = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/routes`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `History failed: ${res.status}`);

      const co2 = data.reduce((sum, r) => sum + (r.co2_g || 0), 0);
      setStats({ trips: data.length, co2 });

      setResults(data);
      setSelected(null);
      setLine(null);
      setWeather(null);
    } catch (err) {
      alert(err.message);
      console.error(err);
    }
  };

  // -------- RENDER --------
  return (
    <>
      <header>
        <div><strong>GreenRoute</strong></div>
        <div>
          {user ? (
            <>
              <span style={{ marginRight: 10 }}>Hello, {user.name}</span>
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            "Please login"
          )}
        </div>
      </header>

      <div className="container">
        {/* AUTH */}
        {!user && (
          <div className="row">
            <form className="card" onSubmit={handleRegister} style={{ flex: 1, minWidth: 280 }}>
              <h3>Register</h3>
              <label>Name</label>
              <input name="name" required />
              <label>Email</label>
              <input name="email" type="email" required />
              <label>Password</label>
              <input name="password" type="password" required />
              <button type="submit">Create account</button>
            </form>

            <form className="card" onSubmit={handleLogin} style={{ flex: 1, minWidth: 280 }}>
              <h3>Login</h3>
              <label>Email</label>
              <input name="email" type="email" required />
              <label>Password</label>
              <input name="password" type="password" required />
              <button type="submit">Login</button>
            </form>
          </div>
        )}

        {/* ROUTE PLANNER */}
        <div className="card">
          <h3>Plan Route</h3>

          <div className="row">
            <div style={{ flex: 1, minWidth: 280 }}>
              <label>Origin (address or "lat,lon")</label>
              <input
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="e.g. Paris"
              />
            </div>
            <div style={{ flex: 1, minWidth: 280 }}>
              <label>Destination (address or "lat,lon")</label>
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Lyon"
              />
            </div>
          </div>

          <div className="row" style={{ marginTop: 8 }}>
            <button onClick={planRoute}>Plan</button>
            <button onClick={saveSelected} disabled={selected == null}>
              Save Selected
            </button>
            <button onClick={loadHistory}>Load History</button>
          </div>

          {/* MAP */}
          <RouteMap lineString={line} />

          {/* ROUTE OPTIONS / HISTORY LIST */}
          <div className="results">
            {results.length === 0 && (
              <p style={{ textAlign: "center", color: "#666" }}>No routes found yet.</p>
            )}

            {results.map((r, i) => (
              <div
                key={r._id || i}
                className="result"
                style={{
                  border: "1px solid #ccc",
                  padding: "10px",
                  borderRadius: "8px",
                  marginBottom: "10px",
                  cursor: "pointer",
                  backgroundColor: selected === i ? "#e6f0ff" : "#fff",
                }}
                onClick={() => {
                  setSelected(i);
                  if (r.geometry) setLine(r.geometry);
                  setWeather(r.weather || null);
                }}
              >
                <div><strong>Option {i + 1}</strong></div>
                <div>
                  Distance: {r.distance_km} km | Duration: {r.duration_min} min | CO₂: {r.co2_g} g
                </div>

                {/* UPDATE + DELETE for saved routes */}
                {r._id && (
                  <div style={{ marginTop: 8, display: "flex", gap: 10 }}>
                    <button
                      style={{
                        backgroundColor: "#007bff",
                        color: "white",
                        border: "none",
                        padding: "5px 10px",
                        borderRadius: "5px",
                        cursor: "pointer",
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        const newMode = window.prompt(
                          "Enter new mode (e.g., 'eco-driving')",
                          r.mode || "driving"
                        );
                        if (!newMode) return;
                        updateRoute(r._id, { mode: newMode });
                      }}
                    >
                      Update
                    </button>
                    <button
                      style={{
                        backgroundColor: "#dc3545",
                        color: "white",
                        border: "none",
                        padding: "5px 10px",
                        borderRadius: "5px",
                        cursor: "pointer",
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm("Are you sure you want to delete this route?")) {
                          deleteRoute(r._id);
                        }
                      }}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* WEATHER + STATS */}
          {stats.trips > 0 && (
            <div className="stats">
              <div className="stat">
                <div><strong>Saved Trips</strong></div>
                <div>{stats.trips}</div>
              </div>
              <div className="stat">
                <div><strong>Total CO₂ Logged (g)</strong></div>
                <div>{stats.co2}</div>
              </div>
            </div>
          )}

          {weather && (
            <div className="stats">
              <div className="stat">
                <div><strong>Weather @ destination</strong></div>
                <div>{weather.condition}, {weather.temp_c} °C</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
