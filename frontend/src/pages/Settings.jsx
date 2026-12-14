
import { useEffect, useState } from "react";
import {
  User,
  Palette,
  Bell,
  Shield,
  Database,
  Wallet,
  Camera,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { uploadProfilePicture } from "../services/auth";

function Settings() {
  const { user, setUser } = useAuth();

  const [activeTab, setActiveTab] = useState("profile");

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("fintrack-theme") || "light";
  });

  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("fintrack-theme", theme);
  }, [theme]);

  const settingsTabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "currency", label: "Currency", icon: Wallet },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: Shield },
    { id: "data", label: "Data Management", icon: Database },
  ];

  const initials = user?.name
    ? user.name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  const handleProfilePictureUpload = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setUploadMessage("");
    setUploadError("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setUploadError("Please select a JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setUploadError("Image size must not exceed 2 MB.");
      e.target.value = "";
      return;
    }

    setUploading(true);

    try {
      const result = await uploadProfilePicture(file);

      setUser((previousUser) => ({
        ...previousUser,
        profile_picture: result.profile_picture,
      }));

      setUploadMessage("Profile picture updated successfully.");
    } catch (error) {
      setUploadError(
        error.response?.data?.detail ||
        "Unable to upload profile picture. Please try again."
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your account and application preferences.</p>
        </div>
      </div>

      <div className="settings-layout">
        <div className="settings-sidebar">
          {settingsTabs.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                className={
                  activeTab === tab.id
                    ? "settings-tab active"
                    : "settings-tab"
                }
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="settings-content">

          {activeTab === "profile" && (
            <div className="settings-panel">
              <h2>Profile Settings</h2>
              <p>Your registered account information.</p>

              <div className="profile-information">

                <label
                  htmlFor="profile-picture-upload"
                  className="profile-avatar-upload"
                  title="Change profile picture"
                >
                  {user?.profile_picture ? (
                    <img
                      src={user.profile_picture}
                      alt="Profile"
                      className="profile-avatar-image"
                    />
                  ) : (
                    <div className="profile-avatar">
                      {initials}
                    </div>
                  )}

                  <span className="profile-camera-icon">
                    <Camera size={15} />
                  </span>
                </label>

                <input
                  id="profile-picture-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleProfilePictureUpload}
                  disabled={uploading}
                  style={{ display: "none" }}
                />

                <div className="profile-detail">
                  <span>Full Name</span>
                  <strong>{user?.name || "Loading..."}</strong>
                </div>

                <div className="profile-detail">
                  <span>Email Address</span>
                  <strong>{user?.email || "Loading..."}</strong>
                </div>

                <div className="profile-detail">
                  <span>Account Status</span>
                  <strong className="account-active">Active</strong>
                </div>

              </div>

              <p>
                {uploading && "Uploading profile picture..."}
                {uploadMessage && uploadMessage}
                {uploadError && uploadError}
              </p>
            </div>
          )}

          {activeTab === "appearance" && (
            <div className="settings-panel">
              <h2>Appearance</h2>
              <p>Customize how FinTrack looks on your device.</p>

              <div className="settings-option">
                <div>
                  <strong>Theme Preference</strong>
                  <p>Choose how FinTrack appears.</p>
                </div>

                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                >
                  <option value="light">Light Mode</option>
                  <option value="dark">Dark Mode</option>
                  <option value="system">System Default</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === "currency" && (
            <div className="settings-panel">
              <h2>Currency Settings</h2>
              <p>Choose the currency used to display your finances.</p>

              <div className="settings-option">
                <div>
                  <strong>Default Currency</strong>
                  <p>Select your preferred currency.</p>
                </div>

                <select defaultValue="NGN">
                  <option value="NGN">NGN - Nigerian Naira (₦)</option>
                  <option value="USD">USD - US Dollar ($)</option>
                  <option value="GBP">GBP - British Pound (£)</option>
                  <option value="EUR">EUR - Euro (€)</option>
                  <option value="CAD">CAD - Canadian Dollar ($)</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="settings-panel">
              <h2>Notification Preferences</h2>
              <p>Choose which notifications you want to receive.</p>

              <div className="settings-option">
                <div>
                  <strong>Budget Alerts</strong>
                  <p>Get notified when you approach your budget limit.</p>
                </div>
                <input type="checkbox" defaultChecked />
              </div>

              <div className="settings-option">
                <div>
                  <strong>Savings Reminders</strong>
                  <p>Receive reminders about your savings goals.</p>
                </div>
                <input type="checkbox" defaultChecked />
              </div>

              <div className="settings-option">
                <div>
                  <strong>Weekly Reports</strong>
                  <p>Receive a summary of your weekly spending.</p>
                </div>
                <input type="checkbox" defaultChecked />
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="settings-panel">
              <h2>Security Settings</h2>
              <p>Manage the security of your FinTrack account.</p>

              <div className="settings-option">
                <div>
                  <strong>Password</strong>
                  <p>Keep your account protected with a secure password.</p>
                </div>

                <button className="settings-action-btn" disabled>
                  Change Password
                </button>
              </div>

              <div className="settings-option">
                <div>
                  <strong>Two-Factor Authentication</strong>
                  <p>Add another layer of protection to your account.</p>
                </div>

                <input type="checkbox" disabled />
              </div>
            </div>
          )}

          {activeTab === "data" && (
            <div className="settings-panel">
              <h2>Data Management</h2>
              <p>Manage your financial data and records.</p>

              <div className="settings-option">
                <div>
                  <strong>Export Financial Data</strong>
                  <p>Download your financial records for backup.</p>
                </div>

                <button className="settings-action-btn">
                  Export Data
                </button>
              </div>

              <div className="settings-option">
                <div>
                  <strong>Clear Application Data</strong>
                  <p>Remove locally stored application information.</p>
                </div>

                <button className="settings-danger-btn" disabled>
                  Clear Data
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default Settings;
