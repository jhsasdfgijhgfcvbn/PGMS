import { useState } from "react";
import { Plus, X } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import StatusBadge from "../../components/ui/StatusBadge";
import EmptyState from "../../components/ui/EmptyState";
import Modal from "../../components/ui/Modal";
import CreateRoomForm from "../../components/forms/CreateRoomForm";
import RoomImageUpload from "../../components/ui/RoomImageUpload";
import { SkeletonCard } from "../../components/ui/Skeleton";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

const BED_STATUS = {
  OCCUPIED: { bg: "rgba(239,68,68,0.9)", label: "Occupied", dot: "#ef4444" },
  AVAILABLE: { bg: "rgba(16,185,129,0.9)", label: "Available", dot: "#10b981" },
  RESERVED: { bg: "rgba(59,130,246,0.9)", label: "Reserved", dot: "#3b82f6" },
  MAINTENANCE: {
    bg: "rgba(245,158,11,0.9)",
    label: "Maintenance",
    dot: "#f59e0b",
  },
  BLOCKED: { bg: "rgba(100,116,139,0.9)", label: "Blocked", dot: "#64748b" },
};

// Statuses owner can manually set (not OCCUPIED — that's set by tenant assignment)
const OWNER_SETTABLE = [
  {
    value: "AVAILABLE",
    label: "Available",
    color: "#10b981",
    desc: "Ready for tenant",
  },
  {
    value: "BLOCKED",
    label: "Blocked",
    color: "#64748b",
    desc: "Blocked for personal use",
  },
  {
    value: "MAINTENANCE",
    label: "Maintenance",
    color: "#f59e0b",
    desc: "Under maintenance",
  },
  {
    value: "RESERVED",
    label: "Reserved",
    color: "#3b82f6",
    desc: "Reserved for someone",
  },
];

const LEGEND = [
  { color: "rgba(239,68,68,0.9)", label: "Occupied" },
  { color: "rgba(16,185,129,0.9)", label: "Available" },
  { color: "rgba(59,130,246,0.9)", label: "Reserved" },
  { color: "rgba(245,158,11,0.9)", label: "Maintenance" },
  { color: "rgba(100,116,139,0.9)", label: "Blocked" },
];

// ── Bed status picker modal ───────────────────────────────────────
const BedStatusModal = ({ bed, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);

  const change = async (newStatus) => {
    if (newStatus === bed.status) return onClose();
    try {
      setLoading(true);
      await api.put(`/owner/beds/${bed.bedId}/status`, null, {
        params: { status: newStatus },
      });
      toast.success(`Bed ${bed.bedNumber} → ${newStatus.toLowerCase()}`);
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const isOccupied = bed.status === "OCCUPIED";

  return (
    <Modal title={`Bed ${bed.bedNumber}`} onClose={onClose}>
      <p className="text-xs text-[var(--text-tertiary)] mb-4">
        {isOccupied
          ? "This bed is currently occupied by a tenant and cannot be changed manually."
          : "Select a new status for this bed."}
      </p>

      {isOccupied ? (
        <div
          className="flex items-center gap-3 px-4 py-4 rounded-2xl"
          style={{
            background: "rgba(239,68,68,0.06)",
            border: "1px solid rgba(239,68,68,0.2)",
          }}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
            style={{ background: "rgba(239,68,68,0.1)" }}
          >
            🛏️
          </div>
          <div>
            <p className="text-sm font-bold text-red-400">Bed is occupied</p>
            <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
              Unassign the tenant first to change this bed's status
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {OWNER_SETTABLE.map((s) => {
            const isCurrent = bed.status === s.value;
            return (
              <button
                key={s.value}
                onClick={() => change(s.value)}
                disabled={loading}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all active:scale-[0.98] disabled:opacity-60"
                style={{
                  background: isCurrent ? `${s.color}12` : "var(--bg-elevated)",
                  border: `1.5px solid ${
                    isCurrent ? s.color : "var(--border)"
                  }`,
                  boxShadow: isCurrent ? `0 0 0 1px ${s.color}30` : "none",
                }}
              >
                <div
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ background: s.color }}
                />
                <div className="flex-1 text-left">
                  <p
                    className="text-sm font-bold"
                    style={{
                      color: isCurrent ? s.color : "var(--text-primary)",
                    }}
                  >
                    {s.label}
                    {isCurrent && (
                      <span className="text-[10px] font-normal ml-2 text-[var(--text-tertiary)]">
                        current
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)]">
                    {s.desc}
                  </p>
                </div>
                {loading && isCurrent && (
                  <span className="w-4 h-4 border-2 border-[var(--border)] border-t-[var(--role-color)] rounded-full animate-spin shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </Modal>
  );
};

// ── Main ─────────────────────────────────────────────────────────
export default function OwnerRooms() {
  const [open, setOpen] = useState(false);
  const [selectedBed, setSelectedBed] = useState(null); // { bedId, bedNumber, status }
  const { data: rooms, loading, refetch } = useApi("/owner/rooms");

  const handleRoomStatus = async (roomId, status) => {
    try {
      await api.put(`/owner/rooms/${roomId}/status`, null, {
        params: { status },
      });
      toast.success("Room status updated");
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5 stagger-children">
      {/* ── Hero ── */}
      <div
        className="relative rounded-2xl overflow-hidden animate-fade-in"
        style={{ height: 110 }}
      >
        <img
          src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80"
          className="w-full h-full object-cover"
          style={{ filter: "brightness(0.3)" }}
          alt=""
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg,rgba(139,92,246,0.65),rgba(109,40,217,0.45))",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-between px-5">
          <div>
            <p className="text-white/70 text-xs">
              {rooms?.length ?? 0} rooms total
            </p>
            <h2 className="text-white font-bold text-2xl leading-none mt-0.5">
              Room Management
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
            <Plus size={15} /> Add Room
          </button>
        </div>
      </div>

      {/* Bed legend + tip */}
      {!loading && (rooms?.length ?? 0) > 0 && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 animate-fade-in">
          {LEGEND.map((l) => (
            <div key={l.label} className="flex items-center gap-1.5">
              <div
                className="w-3 h-3 rounded"
                style={{ background: l.color }}
              />
              <span className="text-[11px] text-[var(--text-tertiary)]">
                {l.label}
              </span>
            </div>
          ))}
          <span className="text-[11px] text-[var(--text-tertiary)] ml-auto hidden sm:block">
            💡 Tap any bed to change its status
          </span>
        </div>
      )}

      {/* Room cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonCard key={i} lines={4} />
          ))}
        </div>
      ) : !rooms?.length ? (
        <EmptyState
          title="No rooms yet"
          message="Create your first room to get started"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-slide-up">
          {rooms.map((room) => {
            const beds = room.beds ?? [];
            const occupied = beds.filter((b) => b.status === "OCCUPIED").length;
            const available = beds.filter(
              (b) => b.status === "AVAILABLE"
            ).length;
            const blocked = beds.filter((b) => b.status === "BLOCKED").length;

            return (
              <div
                key={room.roomId}
                className="rounded-2xl overflow-hidden"
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                }}
              >
                <RoomImageUpload
                  roomId={room.roomId}
                  roomNumber={room.roomNumber}
                  imageUrl={room.imageUrl}
                  onSuccess={refetch}
                  size="md"
                />

                <div className="p-4 space-y-3">
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-widest">
                        Room
                      </p>
                      <p className="text-3xl font-bold text-[var(--text-primary)] leading-none">
                        {room.roomNumber}
                      </p>
                    </div>
                    <StatusBadge status={room.status} size="xs" />
                  </div>

                  {/* Occupancy bar */}
                  <div>
                    <div className="flex justify-between text-[11px] text-[var(--text-tertiary)] mb-1.5">
                      <span>
                        {occupied}/{beds.length} occupied
                      </span>
                      <div className="flex items-center gap-2">
                        {blocked > 0 && (
                          <span className="text-slate-400">
                            {blocked} blocked
                          </span>
                        )}
                        <span className="text-emerald-500 font-semibold">
                          {available} free
                        </span>
                      </div>
                    </div>
                    <div
                      className="h-2 rounded-full overflow-hidden"
                      style={{ background: "var(--bg-elevated)" }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width:
                            beds.length > 0
                              ? `${(occupied / beds.length) * 100}%`
                              : "0%",
                          background:
                            occupied === beds.length
                              ? "#ef4444"
                              : occupied === 0
                              ? "#10b981"
                              : "#f59e0b",
                        }}
                      />
                    </div>
                  </div>

                  {/* ── Bed tiles — clickable ── */}
                  {beds.length > 0 && (
                    <div>
                      <p className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-widest mb-2">
                        Beds{" "}
                        <span className="normal-case font-normal">
                          (tap to manage)
                        </span>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {beds.map((bed) => {
                          const st =
                            BED_STATUS[bed.status] ?? BED_STATUS.AVAILABLE;
                          const label = bed.bedNumber?.includes("-")
                            ? bed.bedNumber.split("-").pop()
                            : bed.bedNumber;
                          // eslint-disable-next-line no-unused-vars
                          const isOccupied = bed.status === "OCCUPIED";

                          return (
                            <button
                              key={bed.bedId}
                              title={`Bed ${bed.bedNumber} · ${st.label} — click to change`}
                              onClick={() =>
                                setSelectedBed({
                                  bedId: bed.bedId,
                                  bedNumber: bed.bedNumber,
                                  status: bed.status,
                                })
                              }
                              className="w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold text-white transition-all hover:scale-110 active:scale-95 relative group"
                              style={{
                                background: st.bg,
                                boxShadow: `0 2px 8px ${st.dot}40`,
                                cursor: "pointer",
                              }}
                            >
                              {label}
                              {/* Lock icon overlay for blocked */}
                              {bed.status === "BLOCKED" && (
                                <span className="absolute -top-1 -right-1 text-[8px]">
                                  🔒
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Stats row */}
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      ["Sharing", room.sharingCapacity ?? room.sharing],
                      ["Occupied", occupied],
                      ["Free", available],
                    ].map(([l, v]) => (
                      <div
                        key={l}
                        className="text-center py-2 rounded-xl"
                        style={{ background: "var(--bg-elevated)" }}
                      >
                        <p className="text-sm font-bold text-[var(--text-primary)]">
                          {v ?? 0}
                        </p>
                        <p className="text-[10px] text-[var(--text-tertiary)] uppercase">
                          {l}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Room status */}
                  <select
                    value={room.status}
                    onChange={(e) =>
                      handleRoomStatus(room.roomId, e.target.value)
                    }
                    className="w-full text-xs rounded-xl px-3 py-2.5 font-medium"
                    style={{
                      background: "var(--bg-elevated)",
                      border: "1px solid var(--border)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    <option value="ACTIVE">Room Active</option>
                    <option value="MAINTENANCE">Room Maintenance</option>
                    <option value="INACTIVE">Room Inactive</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create room modal */}
      {open && (
        <Modal title="Create Room" onClose={() => setOpen(false)}>
          <CreateRoomForm
            onSuccess={() => {
              setOpen(false);
              refetch();
            }}
          />
        </Modal>
      )}

      {/* Bed status picker modal */}
      {selectedBed && (
        <BedStatusModal
          bed={selectedBed}
          onClose={() => setSelectedBed(null)}
          onSuccess={refetch}
        />
      )}
    </div>
  );
}
