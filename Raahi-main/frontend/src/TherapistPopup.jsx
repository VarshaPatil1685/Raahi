import "./TherapistPopup.css";
import { IoArrowBack } from "react-icons/io5";
import { useNavigate } from "react-router-dom";

export default function TherapistPopup({ onClose }) {
    const navigate = useNavigate();
  const therapists = [
    {
      name: "BetterLYF",
      desc: "Online counselling via chat / audio / video",
      url: "https://www.betterlyf.com/",
    },
    {
      name: "MindPeers",
      desc: "Therapy with licensed psychologists",
      url: "https://mindpeers.co/",
    },
    {
      name: "YourDOST",
      desc: "24/7 Emotional support & therapy",
      url: "https://yourdost.com/",
    },
    {
      name: "Manastha",
      desc: "Personalised therapy sessions",
      url: "https://www.manastha.com/",
    },
  ];

  return (
    <div className="popup-overlay">
        <button
  className="dash-back-floating"
  onClick={() => {
    onClose();        // close popup
    navigate("/chat");
  }}
>
  <IoArrowBack size={20} />
</button>

      <div className="popup-box">
        <h2>🌿 You deserve support</h2>
        <p>
          Seeking therapy is a sign of strength — not weakness.  
          Here are trusted platforms where you can talk to a professional:
        </p>

        <ul>
          {therapists.map((t) => (
            <li key={t.name}>
              <h4>{t.name}</h4>
              <p>{t.desc}</p>
              <a href={t.url} target="_blank" rel="noreferrer">
                Visit
              </a>
            </li>
          ))}
        </ul>

        <button className="close-btn" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
