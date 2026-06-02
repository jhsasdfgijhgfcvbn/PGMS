import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import api from "../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../utils/getErrorMessage";

const FIELDS = [
  { key: "old", label: "Current Password", field: "oldPassword" },
  { key: "new", label: "New Password", field: "newPassword" },
  { key: "confirm", label: "Confirm Password", field: "confirmPassword" },
];

const ChangePassword = ({ onSuccess, showCancel = true }) => {
  const [form, setForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [show, setShow] = useState({ old: false, new: false, confirm: false });
  const [loading, setLoad] = useState(false);

  const toggle = (k) => setShow((p) => ({ ...p, [k]: !p[k] }));
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.oldPassword || !form.newPassword || !form.confirmPassword)
      return toast.error("Fill all fields");
    if (form.newPassword !== form.confirmPassword)
      return toast.error("Passwords do not match");
    if (form.newPassword.length < 8)
      return toast.error("Password must be at least 8 characters");
    try {
      setLoad(true);
      await api.post("/auth/change-password", form);
      toast.success("Password updated ✅");
      onSuccess?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoad(false);
    }
  };

  const pw = form.newPassword;
  const rules = [
    { met: pw.length >= 8, label: "At least 8 characters" },
    { met: /[A-Z]/.test(pw), label: "One uppercase letter" },
    { met: /\d/.test(pw), label: "One number" },
  ];

  return (
    <form onSubmit={submit} className="space-y-4">
      {FIELDS.map(({ key, label, field }) => (
        <div key={key}>
          <label className="block text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-1.5">
            {label}
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]">
              <Lock size={15} />
            </div>
            <input
              type={show[key] ? "text" : "password"}
              value={form[field]}
              onChange={set(field)}
              placeholder="••••••••"
              className="w-full rounded-xl pl-10 pr-11 py-2.5 text-sm placeholder-[var(--text-tertiary)] [&::-ms-reveal]:hidden"
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border)",
                color: "var(--text-primary)",
              }}
            />
            <button
              type="button"
              onClick={() => toggle(key)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
            >
              {show[key] ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>
      ))}

      {/* Password strength */}
      <div
        className="rounded-xl px-3 py-2.5 space-y-1.5"
        style={{ background: "var(--bg-elevated)" }}
      >
        {rules.map((r) => (
          <p
            key={r.label}
            className="text-[11px] flex items-center gap-2 transition-colors"
            style={{ color: r.met ? "#10b981" : "var(--text-tertiary)" }}
          >
            <span className="font-bold">{r.met ? "✓" : "○"}</span>
            {r.label}
          </p>
        ))}
      </div>

      <div className="flex gap-2">
        {showCancel && (
          <button
            type="button"
            onClick={onSuccess}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            style={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--border)",
            }}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-60 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
          style={{ background: "#10b981" }}
        >
          {loading && (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          )}
          {loading ? "Updating..." : "Update Password"}
        </button>
      </div>
    </form>
  );
};

export default ChangePassword;
