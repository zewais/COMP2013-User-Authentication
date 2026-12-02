import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";
import type { AuthToken } from "../types/authTypes";

export default function useAuth() {
  const navigate = useNavigate();
  const token = Cookies.get("jwt-authorization");
  const getCurrentUser = (): AuthToken | null => {
    if (!token) {
      return null;
    }

    try {
      const decodedToken = jwtDecode<AuthToken>(token);
      //   if (!decodedToken.exp || decodedToken.exp * 1000 <= Date.now()) {
      //     return null;
      //   }
      return decodedToken;
    } catch {
      return null;
    }
  };
  const currentUser = getCurrentUser();
  const isAuthenticated = currentUser != null;

  const handleLogout = () => {
    Cookies.remove("jwt-authorization");
    navigate("/login", { replace: true });
  };

  return { currentUser, isAuthenticated, handleLogout };
}
