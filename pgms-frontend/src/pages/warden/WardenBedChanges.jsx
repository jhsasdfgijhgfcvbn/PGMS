import { useReducer, useEffect, useCallback } from "react";
import { BedDouble } from "lucide-react";
import { SkeletonCard } from "../../components/ui/Skeleton";
import TabGroup from "../../components/ui/TabGroup";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

const AVATAR_COLORS = [
  "#6366f1",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
  "#3b82f6",
];
const avatarColor = (name) =>
  AVATAR_COLORS[(name?.charCodeAt(0) ?? 0) % AVATAR_COLORS.length];

const SHARING_LABELS = {
  1: "Private 👤",
  2: "Double 👥",
  3: "Triple 👨‍👩‍👦",
  4: "Quad 👨‍👩‍👧‍👦",
};

const init = {
  requests: [],
  approved: [],
  loading: true,
  availBeds: {},
  selectedBed: {},
  reasons: {},
  bedLoading: {},
  actionLoading: null,
  tab: "REQUESTED",
};
const reducer = (s, a) => {
  switch (a.type) {
    case "LOADED":
      return {
        ...s,
        requests: a.requests,
        approved: a.approved,
        loading: false,
      };
    case "LOADING":
      return { ...s, loading: true };
    case "SET_TAB":
      return { ...s, tab: a.tab };
    case "BEDS_LOADING":
      return { ...s, bedLoading: { ...s.bedLoading, [a.id]: true } };
    case "BEDS_LOADED":
      return {
        ...s,
        bedLoading: { ...s.bedLoading, [a.id]: false },
        availBeds: { ...s.availBeds, [a.id]: a.beds },
      };
    case "SELECT_BED":
      return { ...s, selectedBed: { ...s.selectedBed, [a.reqId]: a.bedId } };
    case "SET_REASON":
      return { ...s, reasons: { ...s.reasons, [a.id]: a.value } };
    case "ACT_START":
      return { ...s, actionLoading: a.id };
    case "ACT_DONE":
      return { ...s, actionLoading: null };
    default:
      return s;
  }
};

const currentMonth = () => new Date().toISOString().slice(0, 7);

export default function WardenBedChanges() {
  const [state, dispatch] = useReducer(reducer, init);
  const {
    requests,
    approved,
    loading,
    availBeds,
    selectedBed,
    reasons,
    bedLoading,
    actionLoading,
    tab,
  } = state;

  const load = useCallback(async () => {
    dispatch({ type: "LOADING" });
    try {
      const [req, app] = await Promise.all([
        api.get("/warden/bed-change-requests?status=REQUESTED"),
        api.get("/warden/bed-change-requests?status=APPROVED"),
      ]);
      dispatch({ type: "LOADED", requests: req.data, approved: app.data });
    } catch (err) {
      toast.error(getErrorMessage(err));
      dispatch({ type: "LOADED", requests: [], approved: [] });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const fetchBeds = async (reqId, sharing) => {
    dispatch({ type: "BEDS_LOADING", id: reqId });
    try {
      const res = await api.get(`/warden/available-beds?sharing=${sharing}`);
      dispatch({ type: "BEDS_LOADED", id: reqId, beds: res.data });
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const approve = async (reqId) => {
    const bedId = selectedBed[reqId];
    if (!bedId) return toast.error("Select a bed first");
    dispatch({ type: "ACT_START", id: reqId });
    try {
      await api.put(`/warden/bed-change-requests/${reqId}`, {
        status: "APPROVED",
        newBedId: Number(bedId),
        rejectionReason: null,
      });
      toast.success("Request approved ✅");
      load();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        (typeof err?.response?.data === "string" ? err.response.data : null) ||
        err?.message ||
        "Approval failed — please try again";
      toast.error(msg);
    } finally {
      dispatch({ type: "ACT_DONE" });
    }
  };

  const reject = async (reqId) => {
    if (!reasons[reqId]?.trim()) return toast.error("Reason required");
    dispatch({ type: "ACT_START", id: reqId });
    try {
      await api.put(`/warden/bed-change-requests/${reqId}`, {
        status: "REJECTED",
        newBedId: null,
        rejectionReason: reasons[reqId],
      });
      toast.success("Request rejected");
      load();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        (typeof err?.response?.data === "string" ? err.response.data : null) ||
        err?.message ||
        "Rejection failed — please try again";
      toast.error(msg);
    } finally {
      dispatch({ type: "ACT_DONE" });
    }
  };

  const execute = async (reqId) => {
    dispatch({ type: "ACT_START", id: reqId });
    try {
      await api.post(`/warden/bed-change-requests/${reqId}/execute`);
      toast.success("Bed change executed ✅");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      dispatch({ type: "ACT_DONE" });
    }
  };

  const cm = currentMonth();
  const list = tab === "REQUESTED" ? requests : approved;

  return (
    <div className="space-y-5 stagger-children">
      {/* ── Hero ── */}
      <div
        className="relative rounded-2xl overflow-hidden animate-fade-in"
        style={{ height: 110 }}
      >
        <img
          src="https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1200&q=80"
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
              {requests.length} pending · {approved.length} approved
            </p>
            <h2 className="text-white font-bold text-2xl leading-none mt-0.5">
              Bed Changes
            </h2>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center text-2xl">
            🛏️
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div
        className="rounded-2xl p-3 animate-slide-up"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
        }}
      >
        <TabGroup
          tabs={[
            { label: `Pending (${requests.length})`, value: "REQUESTED" },
            { label: `Approved (${approved.length})`, value: "APPROVED" },
          ]}
          activeTab={tab}
          onChange={(t) => dispatch({ type: "SET_TAB", tab: t })}
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <SkeletonCard key={i} lines={4} />
          ))}
        </div>
      ) : !list.length ? (
        /* Beautiful empty state */
        <div
          className="relative rounded-2xl overflow-hidden"
          style={{ height: 200 }}
        >
          <img
            src="https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&q=80"
            className="w-full h-full object-cover"
            style={{ filter: "brightness(0.25)" }}
            alt=""
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(135deg,rgba(16,185,129,0.5),rgba(5,150,105,0.4))",
            }}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
            <p className="text-5xl mb-3">✅</p>
            <p className="text-white font-bold text-lg">
              {tab === "REQUESTED"
                ? "No pending requests"
                : "No approved requests"}
            </p>
            <p className="text-white/60 text-sm mt-1">
              All bed change requests are handled
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4 animate-slide-up">
          {list.map((r) => (
            <div
              key={r.requestId}
              className="rounded-2xl overflow-hidden transition-all hover:shadow-md"
              style={{
                background: "rgba(139,92,246,0.04)",
                border: "1px solid rgba(139,92,246,0.2)",
              }}
            >
              <div className="h-1 w-full" style={{ background: "#8b5cf6" }} />
              <div className="p-4 space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-bold text-white shrink-0"
                      style={{ background: avatarColor(r.tenantName) }}
                    >
                      {r.tenantName?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-[var(--text-primary)]">
                        {r.tenantName}
                      </p>
                      <p className="text-xs text-[var(--text-tertiary)]">
                        Room {r.currentRoom ?? "—"} · Bed {r.currentBed ?? "—"}
                      </p>
                    </div>
                  </div>
                  <span
                    className="badge text-[10px] font-bold px-2.5 py-1 rounded-full"
                    style={{
                      background: "rgba(139,92,246,0.15)",
                      color: "#8b5cf6",
                    }}
                  >
                    {SHARING_LABELS[r.preferredSharing] ??
                      `${r.preferredSharing} sharing`}
                  </span>
                </div>

                {/* Reason */}
                <div
                  className="px-3 py-2.5 rounded-xl text-xs text-[var(--text-secondary)]"
                  style={{ background: "var(--bg-elevated)" }}
                >
                  💬 {r.reason}
                </div>

                {/* Approved info */}
                {tab === "APPROVED" && r.effectiveMonth && (
                  <div
                    className="px-3 py-2.5 rounded-xl text-xs"
                    style={{
                      background: "rgba(139,92,246,0.06)",
                      border: "1px solid rgba(139,92,246,0.15)",
                    }}
                  >
                    <span className="text-[var(--text-tertiary)]">
                      Effective:{" "}
                    </span>
                    <span
                      className={`font-bold ${
                        r.effectiveMonth <= cm
                          ? "text-emerald-500"
                          : "text-[var(--text-primary)]"
                      }`}
                    >
                      {r.effectiveMonth}
                    </span>
                    {r.approvalComment && (
                      <p className="text-emerald-400 mt-0.5">
                        {r.approvalComment}
                      </p>
                    )}
                  </div>
                )}

                {/* Pending actions */}
                {tab === "REQUESTED" && (
                  <>
                    <button
                      onClick={() => fetchBeds(r.requestId, r.preferredSharing)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-white transition-all hover:opacity-90"
                      style={{
                        background: "linear-gradient(135deg,#8b5cf6,#7c3aed)",
                      }}
                    >
                      {bedLoading[r.requestId]
                        ? "Loading beds..."
                        : "🔍 Check Available Beds"}
                    </button>

                    {availBeds[r.requestId]?.length === 0 && (
                      <p className="text-xs text-red-400 px-1">
                        ⚠️ No available beds for {r.preferredSharing}-sharing
                      </p>
                    )}

                    {(availBeds[r.requestId]?.length ?? 0) > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {availBeds[r.requestId].map((bed) => (
                          <div
                            key={bed.bedId}
                            onClick={() =>
                              dispatch({
                                type: "SELECT_BED",
                                reqId: r.requestId,
                                bedId: bed.bedId,
                              })
                            }
                            className="p-3 rounded-xl cursor-pointer transition-all active:scale-95"
                            style={{
                              background:
                                selectedBed[r.requestId] === bed.bedId
                                  ? "rgba(139,92,246,0.15)"
                                  : "var(--bg-elevated)",
                              border: `1.5px solid ${
                                selectedBed[r.requestId] === bed.bedId
                                  ? "#8b5cf6"
                                  : "var(--border)"
                              }`,
                            }}
                          >
                            <p className="text-xs font-bold text-[var(--text-primary)]">
                              Room {bed.roomNumber}
                            </p>
                            <p className="text-[11px] text-[var(--text-tertiary)]">
                              Bed {bed.bedNumber}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex gap-2">
                      <button
                        onClick={() => approve(r.requestId)}
                        disabled={actionLoading === r.requestId}
                        className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
                        style={{
                          background: "linear-gradient(135deg,#10b981,#059669)",
                        }}
                      >
                        Approve ✓
                      </button>
                      <div className="flex-1 flex gap-1.5">
                        <input
                          placeholder="Rejection reason"
                          value={reasons[r.requestId] ?? ""}
                          onChange={(e) =>
                            dispatch({
                              type: "SET_REASON",
                              id: r.requestId,
                              value: e.target.value,
                            })
                          }
                          className="flex-1 min-w-0 text-xs rounded-xl px-3 placeholder-[var(--text-tertiary)]"
                          style={{
                            background: "var(--bg-elevated)",
                            border: "1px solid var(--border)",
                            color: "var(--text-primary)",
                          }}
                        />
                        <button
                          onClick={() => reject(r.requestId)}
                          disabled={actionLoading === r.requestId}
                          className="px-3 py-2.5 rounded-xl text-xs font-bold text-white disabled:opacity-60 shrink-0"
                          style={{
                            background:
                              "linear-gradient(135deg,#ef4444,#dc2626)",
                          }}
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </>
                )}

                {/* Execute action */}
                {tab === "APPROVED" && (
                  <button
                    onClick={() => execute(r.requestId)}
                    disabled={actionLoading === r.requestId}
                    className="w-full py-2.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 disabled:opacity-60 transition-all"
                    style={{
                      background: "linear-gradient(135deg,#8b5cf6,#7c3aed)",
                      boxShadow: "0 4px 16px rgba(139,92,246,0.3)",
                    }}
                  >
                    {actionLoading === r.requestId && (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    )}
                    <BedDouble size={14} /> Execute Bed Change
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
