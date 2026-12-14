
import api from "./api";

// Register a new user
export const registerUser = async (userData) => {
  const response = await api.post("/api/users/register", userData);
  return response.data;
};

// Login an existing user
export const loginUser = async (loginData) => {
  const response = await api.post("/api/users/login", loginData);

  localStorage.setItem("access_token", response.data.access_token);

  return response.data;
};

// Get the logged-in user's profile
export const getCurrentUser = async () => {
  const response = await api.get("/api/users/me");
  return response.data;
};

// Upload or change profile picture
export const uploadProfilePicture = async (imageFile) => {
  const formData = new FormData();
  formData.append("file", imageFile);

  const response = await api.put(
    "/api/users/profile-picture",
    formData,
    {
      headers: {
        "Content-Type": undefined,
      },
    }
  );

  return response.data;
};

// Logout
export const logoutUser = () => {
  localStorage.removeItem("access_token");
};
