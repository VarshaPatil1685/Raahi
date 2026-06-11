import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Login.css";

const API_URL =`${import.meta.env.VITE_API_URL}/api/auth`

export function LoginSignup() {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ nickname: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    try {
      const url = isLogin ? "/login" : "/signup";
      const payload = {
        nickname: !isLogin ? form.nickname : undefined,
        email: form.email,
        password: form.password,
      };

      const res = await axios.post(`${API_URL}${url}`, payload);

      const msg = res.data.message?.toLowerCase() || "";

      if (msg.includes("login successful") || msg.includes("welcome back")) {
        localStorage.setItem("token", res.data.token);

        if (res.data.user?.nickname) {
          localStorage.setItem("nickname", res.data.user.nickname);
        }

        navigate("/terms");
        return;
      }



    } catch (err) {
      setMessage(err.response?.data.message || "Something went wrong");
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API_URL}/google`;
  };

  return (
    <div className="app-container">
      <div className="background-accent"></div>

      {/* Floating bubbles */}
      {[...Array(6)].map((_, i) => (
        <div key={i} className="bubble"></div>
      ))}

      <div className="login-card">
        <h2>{isLogin ? "Welcome Back 🤗" : "Join Raahi 🌼"}</h2>

        {!isLogin && (
          <input
            className="login-input"
            name="nickname"
            placeholder="Nickname (how Raahi should call you 💛)"
            value={form.nickname}
            onChange={handleChange}
          />
        )}

        <input
          className="login-input"
          type="email"
          name="email"
          placeholder="Email 📩"
          value={form.email}
          onChange={handleChange}
        />

        <input
          className="login-input"
          type="password"
          name="password"
          placeholder="Password 🔐"
          value={form.password}
          onChange={handleChange}
        />

        {/* ✅ Forgot Password link (aligned right) */}
        {isLogin && (
          <div className="forgot-password-container">
            <a href="/forgot-password" className="forgot-password-link">
              Forgot Password?
            </a>
          </div>
        )}

        <button className="login-button" onClick={handleSubmit}>
          {isLogin ? "Login 🚪" : "Sign Up ✨"}
        </button>

        <button className="google-btn" onClick={handleGoogleLogin}>
          💫 Continue with Google
        </button>

        <p className="toggle-text">
          {isLogin ? "New here?" : "Already a friend?"}{" "}
          <span
            onClick={() => {
              setIsLogin(!isLogin);
              setMessage("");
            }}
          >
            {isLogin ? "Create account 💙" : "Login 💫"}
          </span>
        </p>

        {message && <p className="login-message">{message}</p>}
      </div>
    </div>
  );
}
