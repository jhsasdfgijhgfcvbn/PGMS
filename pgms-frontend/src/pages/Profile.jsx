import { useState, useContext, useRef, useEffect, useCallback } from "react";
import {
  Mail,
  Phone,
  User,
  Pencil,
  Calendar,
  Trash2,
  Camera,
  X,
  Shield,
} from "lucide-react";
import AuthContext from "../auth/AuthContext";
import { useApi } from "../hooks/useApi";
import Modal from "../components/ui/Modal";
import ChangePassword from "./ChangePassword";
import { SkeletonCard } from "../components/ui/Skeleton";
import { STATIC_BASE } from "../constants";
import api from "../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../utils/getErrorMessage";

const ROLE_GRADIENT = {
  OWNER: "linear-gradient(135deg, #6366f1, #4f46e5)",
  WARDEN: "linear-gradient(135deg, #10b981, #059669)",
  TENANT: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
};

const ROLE_BADGE = {
  OWNER: { bg: "rgba(99,102,241,0.1)", color: "#818cf8" },
  WARDEN: { bg: "rgba(16,185,129,0.1)", color: "#34d399" },
  TENANT: { bg: "rgba(139,92,246,0.1)", color: "#a78bfa" },
};

const InfoField = ({ icon, label, value, editing, name, onChange }) => (
  <div className="space-y-1.5">
    <div className="flex items-center gap-1.5 text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest">
      {icon} {label}
    </div>
    {editing ? (
      <input
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-xl px-3 py-2 text-sm"
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border)",
          color: "var(--text-primary)",
        }}
      />
    ) : (
      <p className="text-sm font-semibold text-[var(--text-primary)]">
        {value || "—"}
      </p>
    )}
  </div>
);

export default function Profile() {
  const { user, setUser, refreshUser } = useContext(AuthContext);

  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "" });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [imgMenu, setImgMenu] = useState(false);
  const [pwModal, setPwModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fileRef = useRef();
  const menuRef = useRef();

  const { data: profile, loading } = useApi("/profile");

  useEffect(() => {
    if (!profile) return;
    setUser((prev) => {
      const merged = { ...prev, ...profile };
      localStorage.setItem("user", JSON.stringify(merged));
      return merged;
    });
    setForm({ name: profile.name ?? "", phone: profile.phone ?? "" });
  }, [profile, setUser]);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target))
        setImgMenu(false);
    };
    if (imgMenu) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [imgMenu]);

  const handleFormChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const saveProfile = useCallback(async () => {
    try {
      setSaving(true);
      await api.put("/profile", form);
      setUser((prev) => {
        const updated = { ...prev, name: form.name, phone: form.phone };
        localStorage.setItem("user", JSON.stringify(updated));
        return updated;
      });
      setEdit(false);
      toast.success("Profile updated ✅");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }, [form, setUser]);

  const uploadImage = useCallback(async () => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      setUploading(true);
      await api.put("/profile/image", fd);
      await refreshUser();
      setFile(null);
      setPreview(null);
      toast.success("Profile photo updated ✅");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  }, [file, refreshUser]);

  const removeImage = useCallback(async () => {
    try {
      await api.delete("/profile/image");
      await refreshUser();
      setPreview(null);
      setFile(null);
      toast.success("Photo removed");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, [refreshUser]);

  const imageUrl =
    preview ??
    (user?.profileImage ? `${STATIC_BASE}/${user.profileImage}` : null);
  const initials = (user?.name ?? user?.username ?? "U")
    .charAt(0)
    .toUpperCase();
  const gradient = ROLE_GRADIENT[user?.role] ?? ROLE_GRADIENT.OWNER;
  const roleBadge = ROLE_BADGE[user?.role] ?? ROLE_BADGE.OWNER;

  if (loading && !user)
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <SkeletonCard lines={3} />
        <SkeletonCard lines={4} />
      </div>
    );

  return (
    <div className="max-w-2xl mx-auto space-y-4 stagger-children">
      {/* ── Header card ──────────────────────────── */}
      <div className="card p-6 animate-fade-in">
        <div className="flex items-center gap-5">
          {/* Avatar */}
          <div className="relative shrink-0">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="avatar"
                className="w-20 h-20 rounded-2xl object-cover"
                style={{ border: "3px solid var(--role-color)" }}
              />
            ) : (
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-2xl font-bold"
                style={{
                  background: gradient,
                  boxShadow: `0 8px 24px var(--role-glow)`,
                }}
              >
                {initials}
              </div>
            )}

            {/* Camera button */}
            <div ref={menuRef} className="absolute -bottom-1 -right-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setImgMenu((p) => !p);
                }}
                className="w-7 h-7 rounded-full flex items-center justify-center shadow-lg transition-colors"
                style={{
                  background: "var(--bg-card)",
                  border: "2px solid var(--border)",
                }}
              >
                {imgMenu ? (
                  <X size={11} className="text-[var(--text-secondary)]" />
                ) : (
                  <Pencil size={11} className="text-[var(--text-secondary)]" />
                )}
              </button>

              {imgMenu && (
                <div
                  className="absolute right-0 top-9 w-40 rounded-xl overflow-hidden shadow-2xl z-10 animate-scale-in"
                  style={{
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                  }}
                >
                  <button
                    onClick={() => {
                      fileRef.current?.click();
                      setImgMenu(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] transition-colors"
                  >
                    <Camera size={13} style={{ color: "var(--role-color)" }} />{" "}
                    Upload Photo
                  </button>
                  {user?.profileImage && (
                    <button
                      onClick={() => {
                        removeImage();
                        setImgMenu(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 size={13} /> Remove Photo
                    </button>
                  )}
                </div>
              )}

              <input
                type="file"
                ref={fileRef}
                hidden
                accept="image/jpeg,image/png"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setFile(f);
                  setPreview(URL.createObjectURL(f));
                  setImgMenu(false);
                }}
              />
            </div>
          </div>

          {/* Name + role */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold text-[var(--text-primary)] truncate">
                {user?.name ?? user?.username}
              </h2>
              <span
                className="badge text-[10px] font-bold"
                style={{ background: roleBadge.bg, color: roleBadge.color }}
              >
                {user?.role}
              </span>
            </div>
            <p className="text-sm text-[var(--text-tertiary)] mt-0.5">
              {user?.email}
            </p>

            {/* Save/cancel photo */}
            {file && (
              <div className="flex gap-3 mt-2">
                <button
                  onClick={uploadImage}
                  disabled={uploading}
                  className="text-xs font-semibold underline underline-offset-2"
                  style={{ color: "var(--role-color)" }}
                >
                  {uploading ? "Saving..." : "Save photo"}
                </button>
                <button
                  onClick={() => {
                    setFile(null);
                    setPreview(null);
                  }}
                  className="text-xs font-semibold text-[var(--text-tertiary)] underline underline-offset-2"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {/* Change password */}
          <button
            onClick={() => setPwModal(true)}
            className="shrink-0 flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl transition-all"
            style={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--border)",
              color: "var(--text-secondary)",
            }}
          >
            <Shield size={13} />
            <span className="hidden sm:inline">Password</span>
          </button>
        </div>
      </div>

      {/* ── Personal Info ─────────────────────────── */}
      {user?.role !== "OWNER" && (
        <div className="card p-5 animate-slide-up">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-tertiary)]">
              Personal Information
            </h3>
            {!edit ? (
              <button
                onClick={() => setEdit(true)}
                className="p-2 rounded-xl hover:bg-[var(--bg-elevated)] transition-colors text-[var(--text-tertiary)] hover:text-[var(--role-color)]"
              >
                <Pencil size={14} />
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={saveProfile}
                  disabled={saving}
                  className="px-4 py-1.5 rounded-xl text-xs font-semibold text-white disabled:opacity-60 hover:opacity-90 transition-opacity"
                  style={{ background: "var(--role-color)" }}
                >
                  {saving ? "Saving..." : "Save"}
                </button>
                <button
                  onClick={() => {
                    setEdit(false);
                    setForm({
                      name: user?.name ?? "",
                      phone: user?.phone ?? "",
                    });
                  }}
                  className="px-4 py-1.5 rounded-xl text-xs font-semibold text-[var(--text-secondary)]"
                  style={{
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border)",
                  }}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <InfoField
              icon={<User size={11} />}
              label="Full Name"
              value={form.name}
              name="name"
              editing={edit}
              onChange={handleFormChange}
            />
            <InfoField
              icon={<Phone size={11} />}
              label="Phone"
              value={form.phone}
              name="phone"
              editing={edit}
              onChange={handleFormChange}
            />
          </div>
        </div>
      )}

      {/* ── Account Info ──────────────────────────── */}
      <div className="card p-5 animate-slide-up">
        <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-tertiary)] mb-5">
          Account Information
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <InfoField
            icon={<User size={11} />}
            label="Username"
            value={user?.username}
            editing={false}
          />
          <InfoField
            icon={<Mail size={11} />}
            label="Email"
            value={user?.email}
            editing={false}
          />
          {user?.role !== "OWNER" && user?.joinedDate && (
            <InfoField
              icon={<Calendar size={11} />}
              label="Member Since"
              value={user.joinedDate}
              editing={false}
            />
          )}
          {user?.role === "TENANT" && user?.tenantType && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest">
                <User size={11} /> Plan Type
              </div>
              <span
                className={`badge text-xs font-bold ${
                  user.tenantType === "DAILY"
                    ? "bg-violet-500/10 text-violet-400"
                    : "bg-blue-500/10 text-blue-400"
                }`}
              >
                {user.tenantType}
              </span>
            </div>
          )}
          {user?.role === "TENANT" && user?.status && (
            <InfoField
              icon={<Shield size={11} />}
              label="Status"
              value={user.status.replace(/_/g, " ")}
              editing={false}
            />
          )}
        </div>
      </div>

      {/* Change Password Modal */}
      {pwModal && (
        <Modal title="Change Password" onClose={() => setPwModal(false)}>
          <ChangePassword onSuccess={() => setPwModal(false)} />
        </Modal>
      )}
    </div>
  );
}
