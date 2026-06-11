import "./LandingPage.css";
import bg from "../public/assets/bg-img.png";
import logo from "../public/assets/logo.png";
import { useNavigate } from "react-router-dom";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="landing-page" style={{ backgroundImage: `url(${bg})` }}>
      {/* Navbar */}
      <nav className="nav">
        <div className="nav-left">
          <img src={logo} alt="Raahi Logo" className="logo" />
        </div>
      </nav>

      {/* Main Hero */}
      <section className="hero">
        <h1 className="hero-title fade-in">
          A light for your emotions,<br />a companion for your soul ✨
        </h1>

        <p className="hero-sub">
          Raahi listens like a friend — with warmth, understanding,
          and emotional clarity.
        </p>

        <div className="buttons">
          <button className="btn primary" onClick={() => navigate("/login")}>
            Begin Your Journey
          </button>

          <button className="btn secondary" onClick={() => navigate("/chat")}>
            Anonymous Mode
          </button>
        </div>
      </section>

      {/* Floating Feature Cards */}
      <section className="cards fade-in-delay">
        <div className="card">💗 Emotional Support</div>
        <div className="card">🧘 Guided Calm</div>
        <div className="card">🌙 Mood Reflections</div>
        <div className="card">🛡 Private & Safe</div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>✨ You matter. Your feelings matter. Your journey matters.</p>
      </footer>
    </div>
  );
}
