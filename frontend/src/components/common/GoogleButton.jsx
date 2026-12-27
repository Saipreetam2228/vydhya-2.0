import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";
import { useAuth } from "../../hooks/useAuth";

export default function GoogleButton() {
  const box = useRef(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    const signIn = async ({ credential }) => {
      try {
        const { data } = await api.post("/auth/google", { credential });
        login(data.user, data.access_token);
        navigate("/");
      } catch (err) {
        toast.error(err.response?.data?.detail || "Google sign-in failed");
      }
    };
    api.get("/auth/google/config").then(({ data }) => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.onload = () => {
        window.google.accounts.id.initialize({ client_id: data.client_id, callback: signIn });
        if (box.current) window.google.accounts.id.renderButton(box.current, { theme: "filled_black", size: "large", width: 300 });
      };
      document.body.appendChild(script);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <div ref={box} className="flex justify-center min-h-10 mb-3" />;
}
