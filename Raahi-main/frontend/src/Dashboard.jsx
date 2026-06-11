import React, { useState, useEffect } from "react";
import "./Dashboard.css";
import { IoArrowBack } from "react-icons/io5";
import { useNavigate } from "react-router-dom";

const mockWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Sparkline({ data = [], width = 320, height = 80, color = "#7eb6ff" }) {
  if (!data.length) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const stepX = width / (data.length - 1 || 1);

  const points = data
    .map((v, i) => `${i * stepX},${height - ((v - min) / (max - min || 1)) * height}`)
    .join(" ");

  const pathD = data
    .map((v, i) => {
      const x = i * stepX;
      const y = height - ((v - min) / (max - min || 1)) * height;
      return `${i === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");

  return (
    <svg className="dash-sparkline" width={width} height={height}>
      <path d={`${pathD} L ${width} ${height} L 0 ${height} Z`} fill={`${color}22`} />
      <polyline points={points} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
      {data.map((v, i) => {
        const x = i * stepX;
        const y = height - ((v - min) / (max - min || 1)) * height;
        return <circle key={i} cx={x} cy={y} r={3.5} fill={color} />;
      })}
    </svg>
  );
}

export default function Dashboard() {
  const PRESENTATION_MODE = true;
  const navigate = useNavigate();

  // ---- UI State ----
  const [mood, setMood] = useState(5);
  const [journal, setJournal] = useState("");
  const [moodHistory, setMoodHistory] = useState([]);
  const [moodCounts, setMoodCounts] = useState({});
  const [journalCountThisWeek, setJournalCountThisWeek] = useState(0);
  const [selfCareToday, setSelfCareToday] = useState(0);

  // ---- Data Fetcher ----
  const loadDashboard = async () => {
    if (PRESENTATION_MODE) return; // skip network for demo

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/dashboard", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) return;
      const data = await res.json();

      setMood(data.moodToday ?? 3);
      setMoodHistory(data.moodHistory ?? []);
      setMoodCounts(data.moodDistribution ?? {});
      setJournal(data.journalLatest ?? "");
      setJournalCountThisWeek(data.journalCountThisWeek ?? 0);
      setSelfCareToday(data.selfCareToday ?? 0);
    } catch (err) {
      console.error(err);
    }
  };

  // ---- Presentation Mode ----
  useEffect(() => {
    if (!PRESENTATION_MODE) return;
    setMood(5);
    setJournal(
      "Today was surprisingly good. I finished my tasks, took a break, and spent time on myself. Feeling proud and calm."
    );
    setMoodHistory([4, 3, 5, 4, 2, 4, 5]);
    setMoodCounts({ Happy: 18, Neutral: 6, Sad: 3, Anxious: 4 });
    setJournalCountThisWeek(5);
    setSelfCareToday(3);
  }, []);

  // ---- Backend fetch on load ----
  useEffect(() => {
    loadDashboard();
  }, []);

  // ---- Theme ----
  useEffect(() => {
    const theme = localStorage.getItem("theme") || "light";
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, []);

  return (
    <div className="raahi-dashboard-root">
      {/* SIDEBAR */}
      {/* <aside className="dash-sidebar">
        <nav className="dash-nav">
          <a className="active">Dashboard</a>
          <a>Chat</a>
          <a>Journal</a>
          <a>Appointments</a>
          <a>Safety</a>
          <a>Settings</a>
        </nav>
        <div className="dash-sidebar-footer">
          <small>You matter • Private & safe</small>
        </div>
      </aside> */}

      {/* MAIN */}
      <main className="dash-main-area">
        <button className="dash-back-floating" onClick={() => navigate("/chat")}>
          <IoArrowBack size={20} />
        </button>

        <header className="dash-topbar">
          <div>
            <h1>Hey Vaishnavi 👋</h1>
            <p className="dash-sub">
              How are you feeling today? — {["😔", "😐", "🙂", "😊", "🤩"][mood - 1]}
            </p>
          </div>
          <div className="dash-top-actions">
            <button className="dash-btn-ghost" onClick={() => navigate("/chat")}>New Chat</button>
            <button className="dash-btn-primary">Start Breathing</button>
          </div>
        </header>

        {/* SUMMARY */}
        <section className="dash-summary-cards">
          <div className="dash-card">
            <div className="dash-card-title">Today's Mood</div>
            <div className="dash-big-mood">{["😔", "😐", "🙂", "😊", "🤩"][mood - 1]}</div>
            <div className="dash-card-note">Tap to update</div>
          </div>

          <div className="dash-card">
            <div className="dash-card-title">Mood Trend (7 days)</div>
            <Sparkline data={moodHistory.length ? moodHistory : [0]} />
            <div className="dash-card-note">Last 7 days</div>
          </div>

          <div className="dash-card">
            <div className="dash-card-title">Journal Entries</div>
            <div className="dash-big-number">{journalCountThisWeek}</div>
            <div className="dash-card-note">This week</div>
          </div>

          <div className="dash-card">
            <div className="dash-card-title">Self-care Completed</div>
            <div className="dash-big-number">{selfCareToday}</div>
            <div className="dash-card-note">Today</div>
          </div>
        </section>

        {/* ANALYTICS */}
        <section className="dash-analytics-grid">
          {/* BAR CHART */}
          <div className="dash-panel">
            <h3>Mood Over Week</h3>
            <div className="dash-bar-chart">
              {mockWeek.map((d, i) => {
                const score = moodHistory[i] ?? 0;
                return (
                  <div key={d} className="dash-bar-col">
                    <div className="dash-bar" style={{ height: `${(score / 5) * 100}%` }}></div>
                    <div className="dash-bar-label">{d}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* PIE-LIKE LIST */}
          <div className="dash-panel">
            <h3>Mood Distribution</h3>
            <div className="dash-pie-like">
              {Object.entries(moodCounts).map(([k, v], i) => {
                const total = Object.values(moodCounts).reduce((a, b) => a + b, 0);
                const pct = total ? Math.round((v / total) * 100) : 0;
                return (
                  <div className="dash-dist-row" key={k}>
                    <div className="dash-dot" style={{ background: ["#7eb6ff", "#cfd8ff", "#ffd6d6", "#ffe1a8"][i] }} />
                    <div className="dash-dist-label">{k}</div>
                    <div className="dash-dist-pct">{pct}%</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* JOURNAL */}
          <div className="dash-panel dash-wide">
            <h3>Latest Journal</h3>
            <p className="dash-journal-text">{journal}</p>
            <textarea className="dash-journal-input" value={journal} onChange={(e) => setJournal(e.target.value)} />
            <div className="dash-panel-actions">
              <button className="dash-btn-ghost">Save</button>
              <button className="dash-btn-primary">Reflect</button>
            </div>
          </div>

          {/* CHAT PREVIEW */}
          <div className="dash-panel">
            <h3>Chat Preview</h3>
            <div className="dash-chat-preview">
              <div className="dash-msg user">I feel overwhelmed lately.</div>
              <div className="dash-msg raahi">I hear you. Want a quick breathing exercise? 🌬</div>
            </div>
            <div className="dash-quick-prompts">
              <button className="dash-chip">Calm me</button>
              <button className="dash-chip">Motivate me</button>
              <button className="dash-chip">Grounding</button>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="dash-footer">
          <div>© 2025 Raahi • Private & confidential</div>
          <div className="dash-footer-links">
            <a>Safety</a>
            <a>Help</a>
            <a>Settings</a>
          </div>
        </footer>
      </main>
    </div>
  );
}
