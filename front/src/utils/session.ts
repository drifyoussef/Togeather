import { NavigateFunction } from "react-router-dom";

// Déconnexion : prévient le backend puis nettoie la session locale
export const logout = async (navigate: NavigateFunction) => {
  try {
    await fetch(`${process.env.REACT_APP_API_URL}/auth/logout`, {
      method: "GET",
      credentials: "include",
    });
  } catch (error) {
    console.error("Logout error:", error);
  }
  localStorage.removeItem("token");
  localStorage.removeItem("currentUserId");
  localStorage.removeItem("firstname");
  localStorage.removeItem("selectedUserId");
  navigate("/connection");
};
