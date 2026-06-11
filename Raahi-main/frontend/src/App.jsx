import { Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./LandingPage";
import { LoginSignup } from "./Login";
import VibeQues from "./VibeQues";
import Terms from "./Terms";
import ChatUI from "./ChatUI";
import OAuthSuccess from "./OAuthSuccess";
import ProfileSettings from "./ProfileSettings";
import React, { useState, useEffect } from "react";
import Dashboard from "./Dashboard";
import Help  from "./Help";
import PrivacySettings from "./PrivacySettings"

export default function App() {
  const token = localStorage.getItem("token");
  const accepted = localStorage.getItem("acceptedTerms");

  useEffect(() => {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
  }
}, []);


  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginSignup />} />
      <Route path="/oauth-success" element={<OAuthSuccess />} />

      <Route
        path="/terms"
        element={token ? <Terms /> : <Navigate to="/login" />}
      />

      <Route
        path="/vibe-quiz"
        element={token && accepted ? <VibeQues /> : <Navigate to="/terms" />}
      />

      <Route
        path="/chat"
        element={token && accepted ? <ChatUI /> : <Navigate to="/terms" />}
      />

      <Route
        path="/settings"
        element={token ? <ProfileSettings /> : <Navigate to="/login" />}
      />
      <Route path="/dashboard" element={<Dashboard />} />

      <Route path="/help" element={<Help />} />

      <Route path="/privacy" element={<PrivacySettings />} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
    
    // <ProfileSettings/>

  );
}
// import React, { useState } from "react";
// import Sidebar from "./Sidebar";
// import ProfileSettings from "./ProfileSettings";
// import PrivacySettings from "./PrivacySettings";

// function App() {
//   const [darkMode, setDarkMode] = useState(false);
//   const [notificationsOn, setNotificationsOn] = useState(true);
//   const [activePage, setActivePage] = useState("profile");

//   return (
//     <div className={`app ${darkMode ? "dark-mode" : ""}`}>
//       {/* Sidebar Component */}
//       <Sidebar
//         darkMode={darkMode}
//         setDarkMode={setDarkMode}
//         notificationsOn={notificationsOn}
//         setNotificationsOn={setNotificationsOn}
//         activePage={activePage}
//         setActivePage={setActivePage}
//       />

//       {/* Main Content */}
//       {activePage === "profile" && <ProfileSettings />}
//       {activePage === "privacy" && <PrivacySettings />}
//     </div>
//   );
// }

// export default App;

