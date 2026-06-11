import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Terms.css";
import logo from "../public/assets/logo.png"; // <-- place your logo in the same folder or update path

export default function Terms() {
  const [isChecked, setIsChecked] = useState(false);
  const navigate = useNavigate();

  const handleCheckbox = (e) => {
    setIsChecked(e.target.checked);
  };

  const handleAgree = () => {
  if (isChecked) {
    localStorage.setItem("acceptedTerms", "true"); // ✅ Save acceptance
    window.location.href = "/vibe-quiz";// ✅ Now routing will allow quiz to open
  }
};


  return (
    <div className="tc-body">
      {/* ✅ Logo fixed at top-left */}
      <div className="tc-logo-wrapper">
        <img src={logo} alt="Raahi Logo" className="tc-logo-fixed" />
      </div>

      <div className="tc-container">
        <h1 className="tc-title">Terms and Conditions</h1>
        <p className="tc-date">Last Updated: October 26, 2025</p>

        <div className="tc-text">
          <p>
            Welcome to <b>Raahi</b>, your space for emotional wellness,
            motivation, and mindful growth. By signing in or using our
            services, you agree to these Terms and Conditions and our Privacy
            Policy.
          </p>

          <p><b>Please review the following carefully:</b></p>

          <ul className="tc-list">
            <li>You must be at least 18 years old, or have guardian permission, to use this platform.</li>
            <li>Raahi is a wellness companion, not a substitute for professional therapy or emergency care.</li>
            <li>Your conversations are kept private and secure. You may delete your data or account at any time.</li>
            <li>Anonymous users can access core features but will not have history or progress stored.</li>
            <li>Voice messages, games, and reflections are meant for emotional support and self-awareness only, not medical diagnosis.</li>
            <li>If you experience emotional crisis or self-harm thoughts, please seek immediate help from a licensed professional or emergency helpline.</li>
            <li>You agree to use Raahi respectfully and avoid sharing harmful, abusive, or misleading content.</li>
            <li>You are responsible for your own account security.</li>
            <li>
              Professionals connected through Raahi are independent providers. 
              Raahi does not control or guarantee their advice.
            </li>
            <li>
              All app content including text, visuals, and audio belongs to Raahi and cannot be copied or reused without permission.
            </li>
            <li>
              By continuing to use Raahi, you agree to future updates to these Terms.
            </li>
          </ul>

          <p>
            For questions or support, contact{" "}
            <a href="mailto:support@raahi.com">support@raahi.com</a> or visit{" "}
            <a href="https://www.raahi.com" target="_blank" rel="noreferrer">
              www.raahi.com
            </a>.
          </p>
        </div>

        <div className="tc-checkbox">
          <input
            type="checkbox"
            id="tcCheckbox"
            checked={isChecked}
            onChange={handleCheckbox}
          />
          <label htmlFor="tcCheckbox">
            I have read and agree to the Terms and Conditions.
          </label>
        </div>

        <button
          className={`tc-btn ${isChecked ? "tc-btn-enabled" : ""}`}
          onClick={handleAgree}
          disabled={!isChecked}
        >
          Agree & Continue
        </button>
      </div>
    </div>
  );
}
