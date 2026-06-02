import { useState } from "react";
import Modal from "../ui/Modal";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

const UTIL_TYPES = ["ELECTRICITY", "WATER", "GAS"];
const UTIL_ICONS = { ELECTRICITY: "⚡", WATER: "💧", GAS: "🔥" };

const prevMonth = () => {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return d.toISOString().slice(0, 7);
};

const UtilityModal = ({ room, doneTypes = [], onClose, onSuccess }) => {
  const [form, setForm] = useState({
    utilityType: "",
    units: "",
    price: "",
    billingMonth: prevMonth(),
  });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const submit = async () => {
    if (!form.utilityType) return toast.error("Select utility type");
    if (doneTypes.includes(form.utilityType))
      return toast.error("Already added for this type");
    if (+form.units <= 0) return toast.error("Enter valid units");
    if (+form.price <= 0) return toast.error("Enter valid price");
    try {
      setLoading(true);
      await api.post(`/warden/rooms/${room.roomId}/utility`, {
        billingMonth: form.billingMonth,
        utilityType: form.utilityType,
        unitsConsumed: +form.units,
        pricePerUnit: +form.price,
      });
      toast.success("Utility bill added ✅");
      onSuccess?.(form.utilityType);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const totalAmt =
    form.units > 0 && form.price > 0
      ? (+form.units * +form.price).toLocaleString("en-IN")
      : null;

  return (
    <Modal title={`Add Utility — Room ${room.roomNumber}`} onClose={onClose}>
      <div className="space-y-4">
        {/* Type selector */}
        <div>
          <label className="block text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-2">
            Utility Type
          </label>
          <div className="grid grid-cols-3 gap-2">
            {UTIL_TYPES.map((t) => {
              const done = doneTypes.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => !done && set("utilityType", t)}
                  disabled={done}
                  className="py-3 rounded-xl text-sm font-semibold border-2 transition-all flex flex-col items-center gap-1"
                  style={{
                    borderColor:
                      form.utilityType === t
                        ? "var(--role-color)"
                        : "var(--border)",
                    background:
                      form.utilityType === t
                        ? "var(--role-muted)"
                        : "var(--bg-elevated)",
                    color: done
                      ? "var(--text-tertiary)"
                      : form.utilityType === t
                      ? "var(--role-color)"
                      : "var(--text-secondary)",
                    opacity: done ? 0.5 : 1,
                    cursor: done ? "not-allowed" : "pointer",
                  }}
                >
                  <span className="text-lg">{UTIL_ICONS[t]}</span>
                  <span className="text-[10px] font-bold uppercase tracking-wide">
                    {t} {done ? "✓" : ""}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Billing month */}
        <div>
          <label className="block text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-1.5">
            Billing Month
          </label>
          <input
            type="month"
            value={form.billingMonth}
            max={prevMonth()}
            onChange={(e) => set("billingMonth", e.target.value)}
            className="w-full rounded-xl px-3 py-2.5 text-sm"
            style={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--border)",
              color: "var(--text-primary)",
            }}
          />
        </div>

        {/* Units & Price */}
        <div className="grid grid-cols-2 gap-3">
          {[
            ["units", "Units Consumed", "e.g. 120"],
            ["price", "Price Per Unit (₹)", "e.g. 8"],
          ].map(([k, label, ph]) => (
            <div key={k}>
              <label className="block text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-1.5">
                {label}
              </label>
              <input
                type="number"
                value={form[k]}
                placeholder={ph}
                onChange={(e) => set(k, e.target.value)}
                className="w-full rounded-xl px-3 py-2.5 text-sm placeholder-[var(--text-tertiary)]"
                style={{
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border)",
                  color: "var(--text-primary)",
                }}
              />
            </div>
          ))}
        </div>

        {/* Total preview */}
        {totalAmt && (
          <div
            className="rounded-xl px-4 py-3 text-sm flex items-center justify-between"
            style={{ background: "var(--role-muted)" }}
          >
            <span className="text-[var(--text-secondary)]">Total Amount</span>
            <span className="font-bold" style={{ color: "var(--role-color)" }}>
              ₹{totalAmt}
            </span>
          </div>
        )}

        <button
          onClick={submit}
          disabled={loading}
          className="w-full py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-60 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
          style={{ background: "var(--role-color)" }}
        >
          {loading && (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          )}
          {loading ? "Adding..." : "Add Utility Bill"}
        </button>
      </div>
    </Modal>
  );
};

export default UtilityModal;
