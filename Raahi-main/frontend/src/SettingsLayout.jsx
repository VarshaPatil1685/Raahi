import React, { useState } from "react";
import Sidebar from "./Sidebar";
import ProfileSettings from "./ProfileSettings";

export default function SettingsLayout() {
  const [activePage, setActivePage] = useState("profile");
  const [notificationsOn, setNotificationsOn] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className="settings-layout">
      <Sidebar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        notificationsOn={notificationsOn}
        setNotificationsOn={setNotificationsOn}
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <div className="settings-content">
        <ProfileSettings />
      </div>
    </div>
  );
}
