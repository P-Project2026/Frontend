import { useEffect, useState } from "react";
import { getToken, getUserName } from "../api/client.js";

function readAuth() {
  return { isLoggedIn: !!getToken(), userName: getUserName() };
}

export default function useAuth() {
  const [auth, setAuth] = useState(readAuth);

  useEffect(() => {
    const update = () => setAuth(readAuth());
    window.addEventListener("auth-change", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("auth-change", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return auth;
}