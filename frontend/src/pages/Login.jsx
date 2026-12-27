import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import authService from "../services/authService";
import toast from "react-hot-toast";
import Network from "../components/common/Network";
import GoogleButton from "../components/common/GoogleButton";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const { login } = useAuth();
  const navigate = useNavigate();

  // Client-side validation before hitting the API
  const validate = () => {
    const newErrors = {};
    if (!email) newErrors.email = "Email address is required";
    else if (!/\S+@\S+\.\S+/.test(email))
      newErrors.email = "Enter a valid email";
    if (!password) newErrors.password = "Password is required";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const data = await authService.login(email, password);
      login(data.user, data.access_token);
      toast.success("Welcome back!");
      navigate("/");
    } catch (err) {
      if (err.response?.status === 401) {
        setErrors({ general: "Invalid email or password" });
      } else {
        toast.error("Server error. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = async () => {
    setLoading(true);
    setErrors({});
    try {
      const data = await authService.guest();
      login(data.user, data.access_token);
      toast.success("Welcome! You are viewing as a guest (read-only).");
      navigate("/");
    } catch {
      toast.error("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative overflow-hidden min-h-screen flex flex-col items-center justify-center gap-6 p-4 bg-gradient-to-br from-[#040b1f] via-[#0a2a5e] to-[#065f73]">
      <Network />
      <p className="relative text-center text-cyan-100 text-lg tracking-wide">Every patient, every doctor, one connected care.</p>
      <style>{`@keyframes beat{to{stroke-dashoffset:-1000}}@media (prefers-reduced-motion:reduce){.ecg{animation:none!important}}`}</style>
      <div className="relative w-full max-w-3xl grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-2xl bg-white">
        <div className="relative overflow-hidden hidden md:flex flex-col justify-center p-10 text-white bg-gradient-to-br from-[#0f4c81] to-[#0a8cf0]">
          <div className="absolute -bottom-16 -left-10 w-48 h-48 rounded-full bg-white/10" />
          <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-white/10" />
          <Activity size={36} />
          <h1 className="text-4xl font-bold tracking-widest mt-4">VYDHYA</h1>
          <p className="text-white/80 mt-1">Care that stays connected</p>
          <svg className="w-full h-24 mt-6" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
            <path className="ecg" d="M0 50H120L135 30L150 70L170 5L195 95L215 50H400" fill="none" stroke="#a5f3fc" strokeWidth="2.5" pathLength="1000" strokeDasharray="400 600" style={{ animation: "beat 3s linear infinite" }} />
          </svg>
        </div>
        <div className="p-8 md:p-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Sign in</h2>
          <form onSubmit={handleSubmit} noValidate className="space-y-3">
            {errors.general && <p className="text-sm text-red-600">{errors.general}</p>}
            <input type="email" aria-label="Email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-12 px-4 rounded-xl bg-gray-100 text-gray-900" />
            {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
            <div className="relative">
              <input type={showPassword ? "text" : "password"} aria-label="Password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full h-12 pl-4 pr-12 rounded-xl bg-gray-100 text-gray-900" />
              <button type="button" aria-label="Show password" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-4 text-gray-500">
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-600">{errors.password}</p>}
            <button type="button" className="text-xs text-blue-700" onClick={() => { sessionStorage.setItem("vydhya_reset", "1"); toast("Continue with Google below, then set a new password."); }}>
              Forgot password?
            </button>
            <button type="submit" disabled={loading} className="w-full h-12 rounded-xl bg-[#0f4c81] text-white font-semibold disabled:opacity-60">
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
          <p className="text-center text-xs text-gray-400 my-4">or</p>
          <GoogleButton />
          <button type="button" onClick={handleGuest} disabled={loading} className="block mx-auto text-xs text-gray-500 underline">View demo as guest</button>
        </div>
      </div>
    </div>
  );
}
