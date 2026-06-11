import React, { useState } from "react";
import "./PrivacySettings.css";
import { IoArrowBack } from "react-icons/io5";
import { useNavigate } from "react-router-dom";

function PrivacySettings() {
  const navigate = useNavigate();
  const [saveChat, setSaveChat] = useState(true);
  const [anonymousMode, setAnonymousMode] = useState(false);
  const token = localStorage.getItem("token");

  const handleToggleSaveChat = async () => {
    const newValue = !saveChat;
    setSaveChat(newValue);

    try {
      const res = await fetch("http://localhost:5000/api/privacy/save-chat", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ value: newValue }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update");

      alert("✅ Save chat preference updated.");
    } catch (err) {
      console.error(err);
      alert("⚠ Could not update save chat preference.");
      setSaveChat(!newValue);
    }
  };

  const handleClearChat = async () => {
    const confirmClear = window.confirm(
      "This will clear your stored chat history with Raahi. Continue?"
    );
    if (!confirmClear) return;

    try {
      const res = await fetch("http://localhost:5000/api/privacy/clear-chats", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to clear chats");

      localStorage.removeItem("raahi_convos");
      alert("🧹 All chat history has been cleared.");
    } catch (err) {
      console.error(err);
      alert("⚠ Could not clear chat history.");
    }
  };

  const handleResetMemory = async () => {
    const confirmReset = window.confirm(
      "This will reset Raahi’s emotional memory and vibe profile. Continue?"
    );
    if (!confirmReset) return;

    try {
      const res = await fetch("http://localhost:5000/api/privacy/reset-memory", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to reset memory");

      alert("🔄 Raahi has forgotten your emotional personalization.");
    } catch (err) {
      console.error(err);
      alert("⚠ Could not reset Raahi’s memory.");
    }
  };

  const handleDownloadData = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/privacy/download", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to fetch data");

      const data = await res.json();

      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "raahi-my-data.json";
      a.click();
      URL.revokeObjectURL(url);

      alert("📦 Your data download has started.");
    } catch (err) {
      console.error(err);
      alert("⚠ Could not download your data.");
    }
  };

  const handleDeleteAccount = async () => {
    const confirmDelete = window.confirm(
      "⚠ This will permanently delete your account and all stored data. This cannot be undone. Continue?"
    );
    if (!confirmDelete) return;

    try {
      const res = await fetch("http://localhost:5000/api/privacy/delete-account", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete account");

      localStorage.clear();
      alert("💔 Your account has been deleted permanently.");
      navigate("/");
    } catch (err) {
      console.error(err);
      alert("⚠ Could not delete account. Please try again.");
    }
  };

  const handleToggleAnonymous = async () => {
    const newValue = !anonymousMode;
    setAnonymousMode(newValue);

    try {
      const res = await fetch("http://localhost:5000/api/privacy/anonymous", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ value: newValue }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update");

      alert(
        newValue
          ? "🕶 Private Session enabled — Raahi won't save this chat."
          : "🕶 Private Session disabled — Raahi can remember again."
      );
    } catch (err) {
      console.error(err);
      alert("⚠ Could not update private session mode.");
      setAnonymousMode(!newValue);
    }
  };

  return (
    <div
      className={`privacy-container ${
        localStorage.getItem("theme") === "dark" ? "dark-mode" : ""
      }`}
    >
      <button
        className="dash-back-floating"
        onClick={() => navigate("/settings")}
      >
        <IoArrowBack size={20} />
      </button>

      <div className="privacy-card">
        <h2>🔐 Privacy & Data Settings</h2>

        <div className="privacy-item">
          <div className="privacy-text">
            <h3>Save Chat History</h3>
            <p>
              Store chat memories. Raahi can remember your past conversations to
              support you better. Turn off if you prefer that nothing is saved.
            </p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={saveChat}
              onChange={handleToggleSaveChat}
            />
            <span className="slider round"></span>
          </label>
        </div>

        <div className="privacy-item">
          <div className="privacy-text">
            <h3>Clear Chat History</h3>
            <p>
              Start fresh. This will remove all previous messages from both your
              device and Raahi’s memory.
            </p>
          </div>
          <button className="btn-clear" onClick={handleClearChat}>
            Clear
          </button>
        </div>

        <div className="privacy-item">
          <div className="privacy-text">
            <h3>Reset Raahi’s Memory</h3>
            <p>
              Reset emotional personalization. Raahi will forget your emotional
              pattern and begin learning again from today.
            </p>
          </div>
          <button className="btn-reset" onClick={handleResetMemory}>
            Reset
          </button>
        </div>

        <div className="privacy-item">
          <div className="privacy-text">
            <h3>Download My Data</h3>
            <p>Your data is yours. You can download everything Raahi knows.</p>
          </div>
          <button className="btn-download" onClick={handleDownloadData}>
            Download
          </button>
        </div>

        <div className="privacy-item">
          <div className="privacy-text">
            <h3>Delete My Account</h3>
            <p>
              End my journey. This will permanently delete your account and all
              stored data.
            </p>
          </div>
          <button className="btn-delete" onClick={handleDeleteAccount}>
            Delete
          </button>
        </div>

        <div className="privacy-item">
          <div className="privacy-text">
            <h3>Private Session Mode</h3>
            <p>
              When enabled, Raahi won’t record or remember anything during this
              chat.
            </p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={anonymousMode}
              onChange={handleToggleAnonymous}
            />
            <span className="slider round"></span>
          </label>
        </div>
      </div>
    </div>
  );
}

export default PrivacySettings;
