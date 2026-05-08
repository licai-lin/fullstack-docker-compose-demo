import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/message")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Request failed with ${response.status}`);
        }
        const contentType = response.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          throw new Error("Expected JSON from /api/message. Check that the backend is running.");
        }
        return response.json();
      })
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <main className="shell">
      <section className="panel">
        <p className="eyebrow">Docker Compose Demo</p>
        <h1>Frontend + Backend in two containers</h1>
        <p className="intro">
          The React app is served by Nginx and proxies API calls to the
          Express backend service through Docker Compose networking.
        </p>

        <div className="status">
          <span className={error ? "dot error" : "dot"} />
          <span>{error ? "Backend unavailable" : data ? "Backend connected" : "Connecting..."}</span>
        </div>

        {data && (
          <div className="result">
            <strong>{data.message}</strong>
            <ul>
              {data.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {error && <p className="error-text">{error}</p>}
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
