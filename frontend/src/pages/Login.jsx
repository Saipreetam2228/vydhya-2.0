import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import authService from "../services/authService";
import toast from "react-hot-toast";
import GoogleButton from "../components/common/GoogleButton";
import ContactCard from "../components/common/ContactCard";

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
    <div className="dark min-h-screen relative overflow-hidden flex items-center justify-center px-4 py-10 bg-[#050b18]">
      <style>{`@keyframes beat{to{stroke-dashoffset:-1000}}@media (prefers-reduced-motion:reduce){.ecg{animation:none!important}}`}</style>
      <svg className="absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-64" viewBox="0 0 800 200" preserveAspectRatio="none" aria-hidden="true">
        <path className="ecg" d="M0 100H180L200 70L220 130L245 20L270 180L290 100H520L540 75L560 125L585 30L610 170L630 100H800" fill="none" stroke="#22d3ee" strokeWidth="2" pathLength="1000" strokeDasharray="300 700" style={{ animation: "beat 3s linear infinite", filter: "drop-shadow(0 0 8px #22d3ee)" }} />
      </svg>
      <div className="relative w-full max-w-sm rounded-3xl border border-white/15 bg-white/5 backdrop-blur-md p-7 shadow-2xl">
          <div className="text-center mb-6">
            <Activity size={32} className="mx-auto text-cyan-400 animate-pulse" />
            <h1 className="text-3xl font-bold tracking-widest text-white mt-2">VYDHYA</h1>
            <p className="text-cyan-300 text-xs">connects you</p>
          </div>
          <GoogleButton />
          <p className="text-center text-xs text-gray-400 mb-4">Invited members use Google · admin signs in below</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* General error */}
            {errors.general && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
                {errors.general}
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wide">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@vydhya.com"
                className={`input-field ${errors.email ? "border-danger focus:ring-danger" : ""}`}
              />
              {errors.email && (
                <p className="text-danger text-xs mt-1">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wide">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`input-field pr-10 ${errors.password ? "border-danger focus:ring-danger" : ""}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-danger text-xs mt-1">{errors.password}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full h-10 mt-2"
            >
              {loading ? "Signing in..." : "Sign in to Dashboard"}
            </button>
          </form>

          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
            <span className="text-xs text-gray-400">or</span>
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
          </div>
          <button
            type="button"
            onClick={handleGuest}
            disabled={loading}
            className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
            Continue as Guest (view only)
          </button>

          <ContactCard />

          <p className="text-center text-xs text-gray-400 mt-6">
            Demo project · all patient and doctor data is fictional
          </p>
      </div>
    </div>
  );
}
