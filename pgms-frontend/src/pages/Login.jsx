import { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, LogIn } from "lucide-react";
import api from "../api/axios";
import AuthContext from "../auth/AuthContext";
import { getErrorMessage } from "../utils/getErrorMessage";
import toast from "react-hot-toast";

const ROLE_ROUTES = { OWNER: "/owner", WARDEN: "/warden", TENANT: "/tenant" };

const STATS = [
  { value: "500+", label: "PGs managed" },
  { value: "12k+", label: "Tenants served" },
  { value: "99.9%", label: "Uptime" },
];

const FEATURES = [
  { icon: "🏠", text: "Room & bed management" },
  { icon: "💰", text: "Automated rent collection" },
  { icon: "📋", text: "Complaints & requests" },
  { icon: "🔔", text: "Real-time notifications" },
  { icon: "📊", text: "Finance analytics" },
  { icon: "🛡️", text: "Secure & role-based access" },
];

export default function Login() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !user.firstLogin) navigate(ROLE_ROUTES[user.role] ?? "/");
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) return toast.error("Fill all fields");
    try {
      setLoading(true);
      const { data } = await api.post("/auth/login", form);
      login(
        data.token,
        data.role,
        data.firstLogin,
        data.name,
        data.profileImage,
        data.tenantType
      );
      toast.success(`Welcome back, ${data.name || data.role}! 👋`);
      if (!data.firstLogin) navigate(ROLE_ROUTES[data.role] ?? "/");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#080810]">
      {/* ── Left panel — branding ──────────────────────────── */}
      <div
        className="hidden lg:flex flex-col justify-between w-[520px] shrink-0 relative overflow-hidden p-12"
        style={{
          background: "linear-gradient(160deg, #0d0d1a 0%, #0a0a14 100%)",
        }}
      >
        {/* Mesh gradient orbs */}
        <div
          className="absolute top-0 left-0 w-80 h-80 rounded-full blur-3xl opacity-30"
          style={{
            background: "radial-gradient(circle, #6366f1 0%, transparent 70%)",
            transform: "translate(-30%, -30%)",
          }}
        />
        <div
          className="absolute bottom-0 right-0 w-64 h-64 rounded-full blur-3xl opacity-20"
          style={{
            background: "radial-gradient(circle, #8b5cf6 0%, transparent 70%)",
            transform: "translate(30%, 30%)",
          }}
        />
        <div
          className="absolute top-1/2 left-1/2 w-48 h-48 rounded-full blur-2xl opacity-10"
          style={{
            background: "radial-gradient(circle, #10b981 0%, transparent 70%)",
            transform: "translate(-50%, -50%)",
          }}
        />

        {/* Dot grid */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl font-bold text-white shadow-lg shadow-indigo-500/25"
              style={{
                background: "linear-gradient(135deg, #6366f1, #4f46e5)",
              }}
            >
              P
            </div>
            <div>
              <p className="text-white font-bold text-lg leading-none tracking-wide">
                PGMS
              </p>
              <p className="text-indigo-300/60 text-xs tracking-widest uppercase mt-0.5">
                Management System
              </p>
            </div>
          </div>
        </div>

        {/* Hero text */}
        <div className="relative z-10 space-y-8">
          <div>
            <h2
              className="text-4xl font-bold leading-tight"
              style={{ fontFamily: "'Sora', sans-serif" }}
            >
              <span className="text-white">Manage your PG</span>
              <br />
              <span
                style={{
                  background: "linear-gradient(135deg, #818cf8, #a78bfa)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                like a pro
              </span>
            </h2>
            <p className="text-slate-400 mt-4 text-sm leading-relaxed max-w-xs">
              Everything you need to run smooth paying guest accommodation —
              from rent to maintenance, all in one place.
            </p>
          </div>

          {/* Features */}
          <div className="grid grid-cols-2 gap-3">
            {FEATURES.map((f) => (
              <div
                key={f.text}
                className="flex items-center gap-2.5 p-3 rounded-xl"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <span className="text-base">{f.icon}</span>
                <span className="text-xs text-slate-300">{f.text}</span>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="flex gap-6">
            {STATS.map((s) => (
              <div key={s.label}>
                <p className="text-xl font-bold text-white">{s.value}</p>
                <p className="text-xs text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-700 relative z-10">
          © {new Date().getFullYear()} PGMS · Secure · Reliable
        </p>
      </div>

      {/* ── Right panel — form ─────────────────────────────── */}
      <div
        className="flex-1 flex items-center justify-center p-6"
        style={{ background: "var(--bg-base)" }}
      >
        <div className="w-full max-w-sm animate-slide-up">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg"
              style={{
                background: "linear-gradient(135deg, #6366f1, #4f46e5)",
              }}
            >
              P
            </div>
            <p className="font-bold text-[var(--text-primary)]">PGMS</p>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h1
              className="text-2xl font-bold text-[var(--text-primary)]"
              style={{ fontFamily: "'Sora', sans-serif" }}
            >
              Welcome back
            </h1>
            <p className="text-sm text-[var(--text-tertiary)] mt-1">
              Sign in to continue managing your PG
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username */}
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-1.5">
                Username
              </label>
              <input
                type="text"
                autoComplete="username"
                placeholder="Enter your username"
                value={form.username}
                onChange={(e) =>
                  setForm((p) => ({ ...p, username: e.target.value }))
                }
                className="w-full rounded-xl px-4 py-3 text-sm transition-all"
                style={{
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border)",
                  color: "var(--text-primary)",
                }}
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, password: e.target.value }))
                  }
                  className="w-full rounded-xl px-4 py-3 pr-11 text-sm transition-all [&::-ms-reveal]:hidden"
                  style={{
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border)",
                    color: "var(--text-primary)",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2 transition-all mt-2 disabled:opacity-60"
              style={{
                background: "linear-gradient(135deg, #6366f1, #4f46e5)",
                boxShadow: loading ? "none" : "0 4px 20px rgba(99,102,241,0.4)",
              }}
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <LogIn size={16} />
              )}
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="text-center text-[11px] text-[var(--text-tertiary)] mt-8">
            Secured with JWT authentication
          </p>
        </div>
      </div>
    </div>
  );
}
