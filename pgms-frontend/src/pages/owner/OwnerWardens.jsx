import { useState } from "react";
import {  Phone, Plus, Calendar } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import EmptyState from "../../components/ui/EmptyState";
import Modal from "../../components/ui/Modal";
import CreateWardenForm from "../../components/forms/CreateWardenForm";
import { SkeletonCard } from "../../components/ui/Skeleton";

const WARDEN_COLORS = [
  "#10b981",
  "#6366f1",
  "#f59e0b",
  "#8b5cf6",
  "#3b82f6",
  "#ef4444",
];
const wardenColor = (name) =>
  WARDEN_COLORS[(name?.charCodeAt(0) ?? 0) % WARDEN_COLORS.length];

export default function OwnerWardens() {
  const [open, setOpen] = useState(false);
  const { data, loading, refetch } = useApi("/owner/wardens");

  const wardens = data?.wardens ?? [];
  const active = wardens.filter((w) => w.status === "ACTIVE");
  const inactive = wardens.filter((w) => w.status === "INACTIVE");

  return (
    <div className="space-y-5 stagger-children">
      {/* ── Hero ── */}
      <div
        className="relative rounded-2xl overflow-hidden animate-fade-in"
        style={{ height: 110 }}
      >
        <img
          src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1200&q=80"
          className="w-full h-full object-cover"
          style={{ filter: "brightness(0.3)" }}
          alt=""
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg,rgba(16,185,129,0.65),rgba(5,150,105,0.45))",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-between px-5">
          <div>
            <p className="text-white/70 text-xs">Management</p>
            <h2 className="text-white font-bold text-2xl leading-none mt-0.5">
              Wardens
            </h2>
          </div>
          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:scale-105 active:scale-95"
            style={{
              background: "rgba(255,255,255,0.2)",
              border: "1px solid rgba(255,255,255,0.3)",
              backdropFilter: "blur(8px)",
            }}
          >
            <Plus size={15} /> Add Warden
          </button>
        </div>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-20 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 animate-slide-up">
          {[
            {
              emoji: "👥",
              label: "Total",
              value: data?.totalWardens ?? 0,
              color: "#6366f1",
            },
            {
              emoji: "✅",
              label: "Active",
              value: data?.activeWardens ?? 0,
              color: "#10b981",
            },
            {
              emoji: "⛔",
              label: "Inactive",
              value: data?.inactiveWardens ?? 0,
              color: "#ef4444",
            },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-2xl p-4 flex items-center gap-3"
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
              }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                style={{ background: `${s.color}15` }}
              >
                {s.emoji}
              </div>
              <div>
                <p className="text-xs text-[var(--text-tertiary)]">{s.label}</p>
                <p className="text-2xl font-bold text-[var(--text-primary)]">
                  {s.value}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Warden cards */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <SkeletonCard key={i} lines={2} />
          ))}
        </div>
      ) : !wardens.length ? (
        <EmptyState message="No wardens yet" />
      ) : (
        <div className="space-y-5 animate-slide-up">
          {[
            { label: "Active", group: active, color: "#10b981" },
            { label: "Inactive", group: inactive, color: "#ef4444" },
          ]
            .filter((s) => s.group.length > 0)
            .map(({ label, group, color }) => (
              <div key={label}>
                <div className="flex items-center gap-2 mb-3">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ background: color }}
                  />
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--text-tertiary)]">
                    {label} ({group.length})
                  </p>
                </div>
                <div className="space-y-3">
                  {group.map((w, i) => {
                    const wColor = wardenColor(w.name);
                    return (
                      <div
                        key={i}
                        className="rounded-2xl overflow-hidden transition-all hover:shadow-md"
                        style={{
                          background: `${color}03`,
                          border: `1px solid ${color}25`,
                        }}
                      >
                        <div className="p-4 flex items-center gap-4">
                          {/* Avatar */}
                          <div
                            className="w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-bold text-white shrink-0"
                            style={{ background: wColor }}
                          >
                            {w.name?.charAt(0).toUpperCase()}
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-sm text-[var(--text-primary)]">
                              {w.name}
                            </p>
                            <div className="flex items-center gap-3 mt-1 flex-wrap">
                              <span className="flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                                <Phone size={10} /> {w.phone}
                              </span>
                              {w.email && (
                                <span className="text-xs text-[var(--text-tertiary)] truncate max-w-[180px]">
                                  {w.email}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Join date */}
                          <div className="text-right shrink-0">
                            <p className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wide">
                              Joined
                            </p>
                            <div
                              className="flex items-center gap-1 mt-0.5"
                              style={{ color }}
                            >
                              <Calendar size={11} />
                              <p className="text-xs font-bold">
                                {w.joinDate ?? "—"}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
        </div>
      )}

      {open && (
        <Modal title="Create Warden Account" onClose={() => setOpen(false)}>
          <CreateWardenForm
            onSuccess={() => {
              setOpen(false);
              refetch();
            }}
          />
        </Modal>
      )}
    </div>
  );
}
