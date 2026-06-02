import { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import EmptyState from "../../components/ui/EmptyState";
import { SkeletonGrid } from "../../components/ui/Skeleton";
import RoomImageUpload from "../../components/ui/RoomImageUpload";
import UtilityModal from "../../components/forms/UtilityModal";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

const prevMonth = () => {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return d.toISOString().slice(0, 7);
};

const BED_STAT_COLORS = {
  AVAILABLE: "bg-emerald-500/10 text-emerald-500",
  OCCUPIED: "bg-red-500/10 text-red-500",
  MAINTENANCE: "bg-amber-500/10 text-amber-500",
  BLOCKED: "bg-slate-500/10 text-slate-400",
  RESERVED: "bg-blue-500/10 text-blue-500",
};

export default function WardenRooms() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const tenantId = params.get("tenantId");
  const tenantType = params.get("tenantType");

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [utilRoom, setUtilRoom] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/warden/rooms");
      const enriched = await Promise.all(
        res.data.map(async (room) => {
          try {
            const [bedsRes, utilRes] = await Promise.all([
              api.get(`/warden/rooms/${room.roomId}/beds`),
              api.get(
                `/warden/rooms/${room.roomId}/utility?month=${prevMonth()}`
              ),
            ]);
            return {
              ...room,
              beds: bedsRes.data ?? [],
              utilities: (utilRes.data ?? []).map((u) => u.utilityType),
            };
          } catch {
            return { ...room, beds: [], utilities: [] };
          }
        })
      );
      setRooms(enriched);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = tenantId
    ? rooms.filter(
        (r) =>
          r.status?.toUpperCase() === "ACTIVE" &&
          (r.beds ?? []).some((b) => b.status === "AVAILABLE")
      )
    : rooms;

  const grouped = filtered.reduce((acc, r) => {
    const s = r.status ?? "UNKNOWN";
    if (!acc[s]) acc[s] = [];
    acc[s].push(r);
    return acc;
  }, {});

  const openRoom = (roomId) =>
    navigate(
      tenantId
        ? `/warden/rooms/${roomId}?tenantId=${tenantId}&tenantType=${tenantType}`
        : `/warden/rooms/${roomId}`
    );

  return (
    <div className="space-y-4 stagger-children">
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
              {tenantId ? "Assign a bed" : `${filtered.length} rooms`}
            </p>
            <h2 className="text-white font-bold text-2xl leading-none mt-0.5">
              {tenantId ? "Select Room" : "Rooms"}
            </h2>
          </div>
        </div>
      </div>

      {tenantId && tenantType && (
        <div
          className="px-4 py-2.5 rounded-xl text-sm font-medium animate-fade-in"
          style={{
            background:
              tenantType === "DAILY"
                ? "rgba(139,92,246,0.08)"
                : "rgba(59,130,246,0.08)",
            border: `1px solid ${
              tenantType === "DAILY"
                ? "rgba(139,92,246,0.2)"
                : "rgba(59,130,246,0.2)"
            }`,
            color: tenantType === "DAILY" ? "#a78bfa" : "#60a5fa",
          }}
        >
          {tenantType === "DAILY"
            ? "Daily tenant — rent calculated at exit"
            : "Monthly tenant — fixed rent per bed"}
        </div>
      )}

      {loading ? (
        <SkeletonGrid count={6} />
      ) : !filtered.length ? (
        <EmptyState
          title="No rooms available"
          message={tenantId ? "No rooms with available beds" : "No rooms found"}
        />
      ) : (
        <div className="space-y-5 animate-slide-up">
          {Object.entries(grouped).map(([status, list]) => (
            <div key={status}>
              {!tenantId && (
                <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--text-tertiary)] mb-3">
                  {status} ({list.length})
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {list.map((room) => {
                  const avail = (room.beds ?? []).filter(
                    (b) => b.status === "AVAILABLE"
                  ).length;
                  const occ = (room.beds ?? []).filter(
                    (b) => b.status === "OCCUPIED"
                  ).length;

                  return (
                    <div key={room.roomId} className="card overflow-hidden">
                      {/* Room photo */}
                      <RoomImageUpload
                        roomId={room.roomId}
                        roomNumber={room.roomNumber}
                        imageUrl={room.imageUrl}
                        onSuccess={load}
                        size="sm"
                        readOnly={!!tenantId}
                      />

                      <div className="p-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wide">
                              Room
                            </p>
                            <p className="text-2xl font-bold text-[var(--text-primary)]">
                              {room.roomNumber}
                            </p>
                          </div>
                          {tenantId && (
                            <span className="badge text-[10px] font-bold bg-emerald-500/10 text-emerald-500">
                              {avail} free
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-3 gap-1.5 text-center">
                          {[
                            ["Sharing", room.sharingCapacity],
                            ["Occupied", occ],
                            ["Free", avail],
                          ].map(([l, v]) => (
                            <div
                              key={l}
                              className="py-2 rounded-xl"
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

                        {!tenantId && (
                          <div className="flex flex-wrap gap-1.5">
                            {Object.entries(
                              (room.beds ?? []).reduce((acc, b) => {
                                acc[b.status] = (acc[b.status] ?? 0) + 1;
                                return acc;
                              }, {})
                            ).map(([s, c]) => (
                              <span
                                key={s}
                                className={`badge text-[10px] ${
                                  BED_STAT_COLORS[s] ?? ""
                                }`}
                              >
                                {s[0]}: {c}
                              </span>
                            ))}
                          </div>
                        )}

                        {!tenantId && (
                          <div className="flex gap-1">
                            {["ELECTRICITY", "WATER", "GAS"].map((t) => (
                              <span
                                key={t}
                                className={`badge text-[9px] ${
                                  room.utilities?.includes(t)
                                    ? "bg-emerald-500/10 text-emerald-500"
                                    : "text-[var(--text-tertiary)]"
                                }`}
                                style={
                                  !room.utilities?.includes(t)
                                    ? { background: "var(--bg-elevated)" }
                                    : {}
                                }
                              >
                                {t[0]}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex gap-2">
                          <button
                            onClick={() => openRoom(room.roomId)}
                            className="flex-1 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90"
                            style={{ background: "var(--role-color)" }}
                          >
                            {tenantId ? "Select Room" : "View Beds"}
                          </button>
                          {!tenantId && (
                            <button
                              onClick={() => setUtilRoom(room)}
                              className="flex-1 py-2 rounded-xl text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)]"
                              style={{
                                background: "var(--bg-elevated)",
                                border: "1px solid var(--border)",
                              }}
                            >
                              + Utility
                            </button>
                          )}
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

      {utilRoom && (
        <UtilityModal
          room={utilRoom}
          doneTypes={utilRoom.utilities ?? []}
          onClose={() => setUtilRoom(null)}
          onSuccess={() => {
            setUtilRoom(null);
            load();
          }}
        />
      )}
    </div>
  );
}
