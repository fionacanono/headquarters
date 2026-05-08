// src/components/Home.jsx
import { useEffect, useState } from "react";
import "./Home.css";
import Journal from "./features/Journal";

const USERNAME = " Fiona";
const API = "http://localhost:5000/api";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning, ";
  if (hour < 17) return "Good afternoon, ";
  return "Good evening, ";
}

export default function Home({ goTo }) {
  const [greeting, setGreeting] = useState(getGreeting());
  const [quote, setQuote] = useState(
    "The secret of getting ahead is getting started.",
  );
  const [editingQuote, setEditingQuote] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);

  // Fetch quote from DB on load
  useEffect(() => {
    fetch(`${API}/settings`)
      .then((res) => res.json())
      .then((data) => {
        if (data.quote) setQuote(data.quote);
      })
      .catch(() => console.error("Could not fetch settings"));
  }, []);

  // Save quote to DB
  const saveQuote = (newQuote) => {
    setQuote(newQuote);
    setEditingQuote(false);
    fetch(`${API}/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quote: newQuote }),
    });
  };

  useEffect(() => {
    const interval = setInterval(() => setGreeting(getGreeting()), 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="home-layout">
      {/* Video Background */}
      <video className="home-bg-video" autoPlay loop muted playsInline>
        <source src="/assets/bg.mp4" type="video/mp4" />
      </video>
      <div className="home-overlay" />

      {/* LEFT COLUMN */}
      <div className="home-left">
        <div className="home-title">
          <span className="title-red">RED</span>
          <span className="title-trophy">TROPHY</span>
          <span className="title-hq">headquarters</span>
        </div>

        <div className="home-quote neon-text">
          {editingQuote ? (
            <textarea
              className="quote-edit"
              value={quote}
              autoFocus
              onChange={(e) => setQuote(e.target.value)}
              onBlur={(e) => saveQuote(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  saveQuote(quote);
                }
                if (e.key === "Escape") setEditingQuote(false);
              }}
            />
          ) : (
            <p
              className="quote-text neon-text"
              onClick={() => setEditingQuote(true)}
            >
              {quote}
            </p>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN */}
      <div className="home-right">
        {/* Greeting Widget */}
        <div className="widget widget-greeting greeting-journal">
          <p>
            {greeting}
            {USERNAME}
          </p>
        </div>

        {/* Journal Widget */}
        <div
          className="widget widget-journal greeting-journal neon-text"
          onClick={() => setJournalOpen(true)}
        >
          <p>What's on your mind today?</p>
        </div>

        {/* Music Widget — Spotify coming later */}
        <div className="widget widget-music">
          <div className="music-album-art" />
          <div className="music-info">
            <p className="music-song">Song Title</p>
            <p className="music-artist">Artist Name</p>
          </div>
          <div className="music-controls">
            <button className="neon-text">⏮</button>
            <button className="play-btn neon-text">▶</button>
            <button className="neon-text">⏭</button>
          </div>
          <div className="music-bar">
            <div className="music-progress" />
          </div>
          <p className="music-playlist neon-text">Go to Library</p>
        </div>
      </div>

      {/* BOTTOM NAV */}
      <div className="home-nav">
        <button className="nav-btn neon-text" onClick={() => goTo("lounge")}>
          Go to Lounge ↓
        </button>
        <button className="nav-btn neon-text" onClick={() => goTo("dashboard")}>
          Go to Dashboard →
        </button>
      </div>

      <Journal isOpen={journalOpen} onClose={() => setJournalOpen(false)} />
    </div>
  );
}
