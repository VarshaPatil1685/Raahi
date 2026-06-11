import React, { useState } from 'react';
import './VibeQues.css';
import Raahilogo from '../public/assets/logo.png'; // adjust path as needed

const QUESTIONS = [
  {
    id: 'vibeToday',
    title: 'If today had a vibe, how would you describe it?',
    choices: [
      '☀ Bright and light',
      '🌤 Calm but mixed',
      '🌧 Low or tired',
      '⚡ Intense or busy',
      '🌙 Quiet and reflective'
    ]
  },
  {
    id: 'freeDay',
    title: 'When you get a free day to yourself, what feels most “you”?',
    choices: [
      '🏡 Relaxing alone or watching something cozy',
      '🎮 Doing something creative or playful',
      '🏞 Hanging out with a few close people',
      '🎉 Going out and socializing',
      '📖 Journaling, reading, or reflecting'
    ]
  },
  {
    id: 'reset',
    title: 'When life feels overwhelming, what usually helps you reset?',
    choices: [
      '🛌 Quiet alone time',
      '💬 Talking it out',
      '✍ Writing or reflecting',
      '🚶 Doing something active',
      '🍫 Small comforts or distractions'
    ]
  },
  {
    id: 'meetingPeople',
    title: 'When you meet new people or join groups, how do you usually feel?',
    choices: [
      '😊 Excited and open',
      '😅 Nervous but try anyway',
      '🙃 Unsure what to say',
      '😔 Prefer to stay on my own'
    ]
  },
  {
    id: 'chapter',
    title: 'If life were a story right now, which chapter title fits best?',
    choices: [
      '✨ A new beginning',
      '🌊 Learning through change',
      '🌧 Finding my balance',
      '☀ Grateful and grounded',
      '🌱 Still growing'
    ]
  }
];

export default function VibeQues() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});

  const current = QUESTIONS[step];

  function select(choice) {
    setAnswers(prev => ({ ...prev, [current.id]: choice }));
  }

  function next() {
    if (step < QUESTIONS.length - 1) setStep(step + 1);
  }

  function prev() {
    if (step > 0) setStep(step - 1);
  }

async function finish() {
  try {
    const token = localStorage.getItem("token");
    const API_URL = import.meta.env.VITE_API_URL;

    const res = await fetch(`${API_URL}/api/profile/vibe`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ vibeProfile: answers }),
    });

    if (res.ok) {
      window.location.href = "/chat";
    } else {
      alert("Something went wrong saving your vibe profile 😔");
    }
  } catch (err) {
    console.error(err);
    alert("Network error. Try again 💛");
  }
}


  return (
    <div className="quiz-container">
      <img src={Raahilogo} alt="Raahi Logo" className="logo" />

      <div className="quiz-card">
        <h1>The Mood Mosaic</h1>

        {/* ✅ Fixed template literal for progress bar */}
        <div className="progress">
          <div
            className="progress-bar"
            style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
          />
        </div>

        <h2>{current.title}</h2>

        <div className="choices">
          {current.choices.map(choice => (
            <button
              key={choice}
              className={`choice-btn ${answers[current.id] === choice ? 'selected' : ''}`}
              onClick={() => select(choice)}
            >
              {choice}
            </button>
          ))}
        </div>

        <div className="nav-buttons">
          {step > 0 && (
            <button onClick={prev} className="back-btn">
              ⬅ Back
            </button>
          )}

          {step < QUESTIONS.length - 1 ? (
            <button
              onClick={next}
              disabled={!answers[current.id]}
              className="next-btn"
            >
              Next ➜
            </button>
          ) : (
            <button
              onClick={finish}
              disabled={!answers[current.id]}
              className="next-btn"
            >
              Finish ✅
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
