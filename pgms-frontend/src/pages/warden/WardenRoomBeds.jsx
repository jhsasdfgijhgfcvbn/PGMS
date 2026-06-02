import { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { BedDouble } from "lucide-react";
import EmptyState from "../../components/ui/EmptyState";
import { SkeletonGrid } from "../../components/ui/Skeleton";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

const BED_STATUS_STYLE = {
  AVAILABLE: {
    bg: "bg-emerald-500/10 border-emerald-500/30 hover:border-emerald-500",
    text: "text-emerald-500",
    label: "Available",
  },
  OCCUPIED: {
    bg: "bg-red-500/10    border-red-500/20",
    text: "text-red-400",
    label: "Occupied",
    disabled: true,
  },
  RESERVED: {
    bg: "bg-blue-500/10   border-blue-500/20",
    text: "text-blue-400",
    label: "Reserved",
    disabled: true,
  },
  MAINTENANCE: {
    bg: "bg-amber-500/10  border-amber-500/20",
    text: "text-amber-400",
    label: "Maintenance",
    disabled: true,
  },
  BLOCKED: {
    bg: "bg-slate-500/10  border-slate-500/20",
    text: "text-slate-500",
    label: "Blocked",
    disabled: true,
  },
};

export default function WardenRoomBeds() {
  const { roomId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const tenantId = params.get("tenantId");
  const tenantType = params.get("tenantType");

  const [beds, setBeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const url = tenantId
          ? `/warden/rooms/${roomId}/available-beds`
          : `/warden/rooms/${roomId}/beds`;
        const res = await api.get(url);
        setBeds(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, [roomId, tenantId]);

  const assignBed = async (bedId) => {
    if (!tenantId) return;
    try {
      setAssigning(bedId);
      await api.post(`/warden/tenants/${tenantId}/beds/${bedId}`);
      toast.success("Bed assigned! ✅");
      setTimeout(() => navigate("/warden/tenants"), 800);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setAssigning(null);
    }
  };

  return (
    <div className="space-y-5 stagger-children">
      {/* ── Hero ── */}
      <div
        className="relative rounded-2xl overflow-hidden animate-fade-in"
        style={{ height: 100 }}
      >
        <img
          src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200&q=80"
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
        <div className="absolute inset-0 flex items-center px-5">
          <div>
            <p className="text-white/70 text-xs">
              {tenantId ? "Choose a bed" : `Room beds`}
            </p>
            <h2 className="text-white font-bold text-2xl leading-none mt-0.5">
              {tenantId ? "Select a Bed" : "Room Beds"}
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
            ? "Daily tenant — total billed at exit"
            : "Monthly tenant — fixed monthly rent"}
        </div>
      )}

      {loading ? (
        <SkeletonGrid count={4} />
      ) : !beds.length ? (
        <EmptyState
          title="No beds"
          message={
            tenantId ? "No available beds in this room" : "No beds found"
          }
        />
      ) : (
        <>
          {/* Legend */}
          {!tenantId && (
            <div className="flex flex-wrap gap-2 animate-fade-in">
              {Object.entries(BED_STATUS_STYLE).map(([s, c]) => (
                <div key={s} className="flex items-center gap-1.5">
                  <div className={`w-3 h-3 rounded-sm border ${c.bg}`} />
                  <span className="text-[11px] text-[var(--text-tertiary)]">
                    {c.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-slide-up">
            {beds.map((bed) => {
              const style =
                BED_STATUS_STYLE[bed.status] ?? BED_STATUS_STYLE.AVAILABLE;
              const isSelectable = tenantId || bed.status === "AVAILABLE";

              return (
                <div
                  key={bed.bedId}
                  onClick={() =>
                    isSelectable && tenantId && assignBed(bed.bedId)
                  }
                  className={`card p-5 border transition-all ${style.bg} ${
                    tenantId && isSelectable
                      ? "cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
                      : ""
                  } ${style.disabled && !tenantId ? "opacity-60" : ""}`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${style.bg} border ${style.bg}`}
                    >
                      <BedDouble size={18} className={style.text} />
                    </div>
                    <div>
                      <p className="font-bold text-[var(--text-primary)]">
                        Bed {bed.bedNumber}
                      </p>
                      {!tenantId && bed.status && (
                        <span
                          className={`text-[11px] font-semibold ${style.text}`}
                        >
                          {style.label}
                        </span>
                      )}
                    </div>
                  </div>

                  {(tenantType === "MONTHLY" || !tenantId) &&
                    bed.rentPerBed && (
                      <p className="text-sm text-[var(--text-tertiary)] mb-3">
                        ₹{bed.rentPerBed?.toLocaleString("en-IN")}
                        {tenantType === "MONTHLY" && (
                          <span className="text-xs ml-1">/month</span>
                        )}
                      </p>
                    )}
                  {tenantId && tenantType === "DAILY" && (
                    <p className="text-xs text-violet-400 mb-3">
                      Daily rate applies — billed at exit
                    </p>
                  )}
                  {!tenantId && bed.status === "RESERVED" && (
                    <div
                      className="rounded-xl p-2.5 mb-3 text-xs text-blue-400"
                      style={{ background: "rgba(59,130,246,0.06)" }}
                    >
                      Reserved for approved bed change ·{" "}
                      <button
                        onClick={() => navigate("/warden/bed-change")}
                        className="underline"
                      >
                        Manage →
                      </button>
                    </div>
                  )}
                  {tenantId && (
                    <button
                      onClick={() => assignBed(bed.bedId)}
                      disabled={assigning === bed.bedId}
                      className="w-full py-2 rounded-xl text-sm font-semibold text-white disabled:opacity-60 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                      style={{ background: "var(--role-color)" }}
                    >
                      {assigning === bed.bedId && (
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      )}
                      {assigning === bed.bedId ? "Assigning..." : "Assign Bed"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
