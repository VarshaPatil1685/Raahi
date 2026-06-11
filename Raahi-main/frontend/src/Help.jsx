import React, { useState, useEffect } from "react";
import "./Help.css";
import { IoArrowBack } from "react-icons/io5";
import { useNavigate } from "react-router-dom";

const HELP_SECTIONS = [
  {
    id: "getting-started",
    title: "Getting Started",
    items: [
      { title: "How to create an account", body: "Open the app → tap Sign up → enter your email → create a password → verify your email. Your Raahi account is ready." },
      { title: "How to log in", body: "Tap Log in, enter email and password, then press Continue." },
      { title: "How to set a profile photo (optional)", body: "Go to Settings → Profile → Edit → Upload a photo. You can skip this step anytime." },
      { title: "How the daily mood check works", body: "Raahi asks you to rate your mood daily with a slider or emojis. Used to generate private insights." }
    ]
  },
  {
    id: "account-settings",
    title: "Account & Settings",
    items: [
      { title: "Changing password", body: "Go to Settings → Account → Change Password. Enter current password and then new password twice." },
      { title: "Changing theme", body: "Open Settings → Appearance. Choose Light, Dark, or System default. Changes apply instantly." },
      { title: "Turning notifications on/off", body: "Settings → Notifications. Toggle daily mood reminders, chat updates, or quiet hours." }
    ]
  },
  {
    id: "troubleshooting",
    title: "Troubleshooting",
    items: [
      { title: "Can’t log in", body: "Check internet connection, try Forgot password, or contact support." },
      { title: "AI not responding", body: "Refresh chat, check connection, restart app. Report to support if problem persists." },
      { title: "Page not loading", body: "Clear cache, update app, or try again later. Attach screenshot if reporting." },
      { title: "How to report an issue", body: "Describe the problem clearly, attach any screenshots, and submit to support." },
      { title: "How to place a troubleshooting issue report", body: "Type your issue in the box below, add screenshots if needed, and click Submit. It will go directly to the support team." }
    ]
  }
];

function Accordion({ section }) {
  const [openIndex, setOpenIndex] = useState(null);
  const [issueText, setIssueText] = useState("");
  const [screenshot, setScreenshot] = useState(null);

  function copyToClipboard(text) {
    navigator.clipboard.writeText(text);
  }

  function handleSubmit(e) {
    e.preventDefault();
    alert(`Issue submitted:\n${issueText}\nScreenshot: ${screenshot ? screenshot.name : "None"}`);
    setIssueText("");
    setScreenshot(null);
  }

  return (
    <div className="help-section">
      <h2 className="help-section-title">{section.title}</h2>

      {section.items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={idx}
            className={`help-accordion-item ${isOpen ? "open" : ""}`}
          >
            <button
              className="help-accordion-btn"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
            >
              <span>{item.title}</span>

              <div className="help-item-controls">
                <span
                  className="help-icon-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    copyToClipboard(item.body);
                  }}
                >
                  📋
                </span>

                <span className="help-chevron">{isOpen ? "▾" : "▸"}</span>
              </div>
            </button>

            {isOpen && (
              <div className="help-accordion-panel">
                <p>{item.body}</p>

                {item.title === "How to place a troubleshooting issue report" && (
                  <form onSubmit={handleSubmit} className="help-issue-form">
                    <textarea
                      placeholder="Describe your issue..."
                      value={issueText}
                      onChange={(e) => setIssueText(e.target.value)}
                      required
                      rows={4}
                    />

                    <input
                      type="file"
                      onChange={(e) => setScreenshot(e.target.files[0])}
                    />

                    <button type="submit">Submit</button>
                  </form>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Help() {
    const navigate = useNavigate();
  useEffect(() => {
    const theme = localStorage.getItem("theme") || "light";
    if (theme === "dark") {
      document.body.classList.add("raahi-dark");
    } else {
      document.body.classList.remove("raahi-dark");
    }
  }, []);

  return (
    
    <div className="help-container">
         <button
                  className="dash-back-floating"
                  onClick={() => navigate("/chat")}
                >
                  <IoArrowBack size={20} />
                </button>
      <header className="help-header">Raahi — Help Desk</header>
      <main className="help-main">
        {HELP_SECTIONS.map((section) => (
          <Accordion key={section.id} section={section} />
        ))}
      </main>
    </div>
  );
}
