import React, { useState, useEffect } from "react";
import { FaCamera, FaTrash, FaBell, FaBellSlash, FaArrowLeft, FaMoon, FaSun } from "react-icons/fa";
import "./ProfileSettings.css";
import { useNavigate } from "react-router-dom";


function ProfileSettings() {
  const navigate = useNavigate();
  const [photo, setPhoto] = useState("https://via.placeholder.com/120");
  const [notificationsOn, setNotificationsOn] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);


  const [form, setForm] = useState({
    fullName: "",
    lastName: "",
    email: "",
    mobile: "",
    nickname: "",
    address: "",
    gender: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.id]: e.target.value });
  };

  const handlePhotoUpload = (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    const base64 = event.target.result;
    setPhoto(base64);
    setForm((prev) => ({ ...prev, profilePhoto: base64 })); // 🔥 ensures save button sends it
  };
  reader.readAsDataURL(file);
};


  const handleDeletePhoto = async () => {
  const token = localStorage.getItem("token");
  await fetch("http://localhost:5000/api/profile/photo", {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });
  setPhoto("https://via.placeholder.com/120");
};


 const handleSubmit = async (e) => {
  e.preventDefault();

  const token = localStorage.getItem("token");

  const res = await fetch("http://localhost:5000/api/profile", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      ...form,
      profilePhoto: photo
    })
  });

  const data = await res.json();
  alert("Profile updated successfully");
};


  const toggleTheme = () => {
    const newTheme = localStorage.getItem("theme") === "dark" ? "light" : "dark";
    localStorage.setItem("theme", newTheme);

    if (newTheme === "dark") {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
  };

  useEffect(() => {
    if (localStorage.getItem("theme") === "dark") {
      document.body.classList.add("dark-mode");
    }
  }, []);
  useEffect(() => {
  const token = localStorage.getItem("token");
  fetch("http://localhost:5000/api/profile", {
    headers: { Authorization: `Bearer ${token}` }
  })
    .then(res => res.json())
    .then(data => {
      setForm({
        fullName: data.fullName || "",
        lastName: data.lastName || "",
        email: data.email || "",
        mobile: data.mobile || "",
        nickname: data.nickname || "",
        address: data.address || "",
        gender: data.gender || "",
        profilePhoto: data.profilePhoto || "https://via.placeholder.com/120", // 🔥 add this
      });

      setPhoto(data.profilePhoto || "https://via.placeholder.com/120");
    });
}, []);


  return (
    <div className="ps-layout">

      {/* ------------------------- */}
      {/*    SIDEBAR (merged)       */}
      {/* ------------------------- */}
      {sidebarOpen && (
  <div
    className="ps-sidebar-overlay"
    onClick={() => setSidebarOpen(false)}
  />
)}

      <div className={`ps-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="ps-sidebar-header">
          <button className="ps-back-btn" onClick={() => navigate("/chat")}>
            <FaArrowLeft />
          </button>

          <h2>My Account</h2>
        </div>

        <ul>
          <li className="active">Profile Settings</li>

          <li className="ps-mode-toggle" onClick={toggleTheme}>
            {localStorage.getItem("theme") === "dark" ? (
              <>
                <FaSun className="ps-mode-icon" /> Light Mode
              </>
            ) : (
              <>
                <FaMoon className="ps-mode-icon" /> Dark Mode
              </>
            )}
          </li>

          <li className="ps-notification-item">
            <span>Notification</span>

            <div className="ps-notification-toggle">
              {notificationsOn ? (
                <FaBell className="bell-icon ringing" />
              ) : (
                <FaBellSlash className="bell-icon-off" />
              )}

              <label className="switch">
                <input
                  type="checkbox"
                  checked={notificationsOn}
                  onChange={() => setNotificationsOn(!notificationsOn)}
                />
                <span className="slider"></span>
              </label>
            </div>
          </li>

          <li onClick={() => navigate("/privacy")}>Privacy</li>

          <li className="ps-logout">Logout</li>
        </ul>
      </div>

      {/* ------------------------- */}
      {/*        MAIN CONTENT       */}
      {/* ------------------------- */}
      <div className="ps-content">
        <button className="ps-hamburger-btn" onClick={() => setSidebarOpen(true)}>
  ☰
</button>

        <div className="ps-main">
          <div className="ps-header">
            <h3>Profile Settings</h3>
          </div>

          <div className="profile-card">

            {/* Profile Photo Section */}
            <div className="profile-photo">
              <div className="photo-container">
                <img src={photo || "https://via.placeholder.com/120"} alt="Profile" />
                <label htmlFor="uploadPhoto" className="camera-icon">
                  <FaCamera />
                </label>
                <input type="file" id="uploadPhoto" accept="image/*" onChange={handlePhotoUpload} />
              </div>

              <div className="photo-buttons">
                <label htmlFor="uploadPhoto" className="upload-btn">
                  Upload Photo
                </label>
                <button type="button" className="delete-btn" onClick={handleDeletePhoto}>
                  <FaTrash /> Delete
                </button>
              </div>
            </div>

            {/* Profile Form */}
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    id="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Last Name</label>
                  <input
                    type="text"
                    id="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    placeholder="Enter last name"
                    required
                  />
                </div>
              </div>

              {/* Gender */}
              <div className="form-row">
                <div className="form-group">
                  <label>Gender</label>
                  <div className="gender-options">
                    <label>
                      <input
                        type="radio"
                        name="gender"
                        value="Male"
                        checked={form.gender === "Male"}
                        onChange={(e) => setForm({ ...form, gender: e.target.value })}
                      />
                      Male
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="gender"
                        value="Female"
                        checked={form.gender === "Female"}
                        onChange={(e) => setForm({ ...form, gender: e.target.value })}
                      />
                      Female
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label>Nickname</label>
                  <input
                    type="text"
                    id="nickname"
                    value={form.nickname}
                    onChange={handleChange}
                    placeholder="Enter nickname"
                  />
                </div>
              </div>

              {/* Contact */}
              <div className="form-row">
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    id="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="example@email.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Mobile Number</label>
                  <input
                    type="tel"
                    id="mobile"
                    value={form.mobile}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    required
                  />
                </div>
              </div>

              {/* Address */}
              <div className="form-row">
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Registration Address</label>
                  <input
                    type="text"
                    id="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Enter address"
                  />
                </div>
              </div>

              {/* Save Button */}
              <button type="submit" className="save-btn">
                Save Changes
              </button>
            </form>

          </div>
        </div>
      </div>

    </div>
  );
}

export default ProfileSettings;
