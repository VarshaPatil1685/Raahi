import React, { useState, useEffect, useRef } from "react";
import "./ChatUI.css";
import { useNavigate } from "react-router-dom";
import { FaCog, FaQuestionCircle, FaTrash } from "react-icons/fa";
import TherapistPopup from "./TherapistPopup";

function ChatUI() {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL;
  const [showTherapistPopup, setShowTherapistPopup] = useState(false);

  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(
    localStorage.getItem("raahi_voice") || ""
  );

  const [voiceEnabled, setVoiceEnabled] = useState(
    JSON.parse(localStorage.getItem("raahi_voice_enabled") || "true")
  );

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);



  const [conversations, setConversations] = useState(
    JSON.parse(localStorage.getItem("raahi_convos") || "[]")
  );
  const [activeChatIndex, setActiveChatIndex] = useState(
    JSON.parse(localStorage.getItem("raahi_convos") || "[]").length - 1
  );

  const messages =
    conversations[activeChatIndex]?.messages ||
    [{ sender: "bot", text: "Hello 🌿 I'm Raahi. I’m here with you. What’s on your mind?" }];

  const [userInput, setUserInput] = useState("");

  useEffect(() => {
    containerRef.current?.scrollTo(0, containerRef.current.scrollHeight);
  }, [messages, isTyping]);

  const updateStorage = (newData) => {
    localStorage.setItem("raahi_convos", JSON.stringify(newData));
    setConversations(newData);
  };

  const createConversation = () => {
    const newConvo = {
      title: "New Chat",
      messages: [
        { sender: "bot", text: "Hello 🌿 I'm Raahi. I’m here with you. What's on your mind?" }
      ],
    };
    const updated = [...conversations, newConvo];
    updateStorage(updated);
    setActiveChatIndex(updated.length - 1);
  };

  // 🗑 Delete chat
  const deleteChat = (e, index) => {
    e.stopPropagation();
    const updated = conversations.filter((_, i) => i !== index);
    updateStorage(updated);

    if (updated.length === 0) {
      createConversation();
      return;
    }

    setActiveChatIndex(Math.min(index, updated.length - 1));
  };

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = SpeechRecognition ? new SpeechRecognition() : null;

  if (recognition) {
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setUserInput(transcript);
      setTimeout(() => handleSend(), 50);

    };
  }

  useEffect(() => {
    if (!recognition) return;

    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setUserInput(transcript);
      setTimeout(() => handleSend(), 50);
    };
  }, []);


  // ✨ Rename chat automatically using first user message
  const renameConversation = (msg) => {
    const updated = [...conversations];
    updated[activeChatIndex].title = msg.slice(0, 28) + "...";
    updateStorage(updated);
  };

  const appendMessage = (text, sender) => {
    const updated = [...conversations];
    updated[activeChatIndex].messages.push({ sender, text });
    updateStorage(updated);

    // 🌟 Voice output only for bot messages
    if (sender === "bot" && voiceEnabled) {
      speak(text);
    }
  };

  const speak = async (text) => {
    const token = localStorage.getItem("token");
    const voiceId = selectedVoice || localStorage.getItem("raahi_voice_id") || "EXAVITQu4vr4xnSDxMaL";

    const res = await fetch(`${API_URL}/api/tts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text: `Speak in emotional supportive tone: ${text}`, voiceId }),
    });

    if (!res.ok) {
      console.error("TTS error:", await res.text());
      return;
    }

    const blob = await res.blob();
    new Audio(URL.createObjectURL(blob)).play();
  };



  const handleSend = async () => {
    const msg = userInput.trim();
    if (!msg) return;

    appendMessage(msg, "user");

    if (conversations[activeChatIndex].title === "New Chat") {
      renameConversation(msg);
    }

    setUserInput("");
    setIsTyping(true);

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ message: msg })
      });

      const data = await res.json();

      // ⬇ always append normal reply
      appendMessage(data.reply || "I'm here with you 🌿", "bot");

      // ⬇ trigger popup ONLY when backend says
      if (data.doctorSuggestion) {
        setShowTherapistPopup(true);
      }

    } catch {
      appendMessage("Hmm… I'm having trouble connecting. You're not alone 💛", "bot");
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="chat-app">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}


      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-top">
          <button className="back-btn" onClick={() => navigate("/dashboard")}>
            ⬅ Dashboard
          </button>

        </div>

        <h2 className=".sidebar-title ">Your Chats</h2>

        <button className="new-chat-btn" onClick={createConversation}>＋ New Chat</button>

        <ul className="chat-list">
          {conversations.map((c, i) => (
            <li
              key={i}
              className={i === activeChatIndex ? "active" : ""}
              onClick={() => setActiveChatIndex(i)}
            >
              {c.title}
              <button className="delete-chat" onClick={(e) => deleteChat(e, i)}>
                <FaTrash />
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {showTherapistPopup && (
        <TherapistPopup onClose={() => setShowTherapistPopup(false)} />
      )}



      {/* Main Chat */}
      <main className="chat-main">
        <div className="top-nav">
          <button className="hamburger-btn" onClick={() => setSidebarOpen(true)}>
            ☰
          </button>
          <h2 className="chat-title">Chat with Raahi</h2>

          <div className="nav-actions">
            {/* Settings */}
            <button
              className="icon-btn"
              title="Settings"
              onClick={() => navigate("/settings")}
            >
              <FaCog size={20} />
            </button>

            {/* Help */}
            <button
              className="icon-btn"
              title="Help"
              onClick={() => navigate("/help")}
            >
              <FaQuestionCircle size={20} />
            </button>
            <div className="voice-control">
              <button
                className={`voice-toggle ${voiceEnabled ? "on" : "off"}`}
                onClick={() => {
                  const newState = !voiceEnabled;
                  setVoiceEnabled(newState);
                  localStorage.setItem("raahi_voice_enabled", JSON.stringify(newState));
                }}
              >
                {voiceEnabled ? "🔊 " : "🔇 "}
              </button>

              {voiceEnabled && (
                <div className="voice-dropdown">
                  <select
                    value={selectedVoice}
                    onChange={(e) => {
                      setSelectedVoice(e.target.value);
                      localStorage.setItem("raahi_voice_id", e.target.value);
                    }}
                  >
                    <option value="SOYHLrjzK2X1ezoPC6cr">🌙 Calm & warm</option>
                    <option value="EXAVITQu4vr4xnSDxMaL">🌸 Comforting female</option>
                    <option value="4BoDaQ6aygOP6fpsUmJe">💙 Gentle male</option>
                    <option value="TRnaQb7q41oL7sV0w6Bu">🌞 Cheerful friend</option>
                  </select>
                </div>
              )}
            </div>

          </div>
        </div>

        <div className="chat-area" ref={containerRef}>
          {messages.map((m, i) => (
            <div key={i} className={`message ${m.sender}`}>
              <div className="chat-bubble">{m.text}</div>
            </div>
          ))}

          {isTyping && (
            <div className="message bot">
              <div className="chat-bubble typing">
                <span></span><span></span><span></span>
              </div>
            </div>
          )}
        </div>

        <div className="input-box">
          <input
            type="text"
            value={userInput}
            placeholder="Share your thoughts..."
            onChange={(e) => setUserInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSend()}
          />
          <button
            className="voice-btn"
            onClick={() => recognition && recognition.start()}
          >
            🎤
          </button>

          <button onClick={handleSend}>➤</button>
        </div>
      </main>

    </div>
  );
}

export default ChatUI;
