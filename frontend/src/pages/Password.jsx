import { useState } from "react";
import toast from "react-hot-toast";
import api from "../services/api";

export default function Password() {
  const [password, setPassword] = useState("");
  const save = async (e) => {
    e.preventDefault();
    try {
      await api.post("/auth/set-password", { password });
      toast.success("Password saved");
      setPassword("");
    } catch (err) {
      toast.error(typeof err.response?.data?.detail === "string" ? err.response.data.detail : "Use at least 8 characters");
    }
  };
  return (
    <form onSubmit={save} className="p-6 max-w-sm space-y-3 text-gray-900 dark:text-white">
      <h2 className="text-xl font-semibold">My password</h2>
      <p className="text-sm text-gray-500">Set it once, then sign in with email and password.</p>
      <input type="password" required minLength={8} className="input-field" placeholder="New password (8+ characters)" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button className="btn-primary w-full h-10">Save password</button>
    </form>
  );
}
