import { useState, useEffect } from "react";
import { Tag, CheckCircle, AlertCircle } from "lucide-react";
import Input from "../ui/Input";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

const PricingForm = ({ onSuccess }) => {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const [month, setMonth] = useState(currentMonth);
  const [existing, setExisting] = useState(null);
  const [pageLoad, setPageLoad] = useState(true);
  const [submitting, setSub] = useState(false);
  const [form, setForm] = useState({
    dailyFoodRate: "",
    noticePeriodDays: "",
    advanceAmount: "",
    dailyRatePerPerson: "",
  });

  useEffect(() => {
    (async () => {
      setPageLoad(true);
      try {
        const res = await api.get(`/pricing/${month}`);
        setExisting(res.data);
        setForm({
          dailyFoodRate: res.data.dailyFoodRate ?? "",
          noticePeriodDays: res.data.noticePeriodDays ?? "",
          advanceAmount: res.data.advanceAmount ?? "",
          dailyRatePerPerson: res.data.dailyRatePerPerson ?? "",
        });
      } catch {
        setExisting(null);
        setForm({
          dailyFoodRate: "",
          noticePeriodDays: "",
          advanceAmount: "",
          dailyRatePerPerson: "",
        });
      } finally {
        setPageLoad(false);
      }
    })();
  }, [month]);

  const handle = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const validate = () => {
    if (!form.dailyFoodRate || +form.dailyFoodRate <= 0)
      return "Enter valid food rate";
    if (!form.noticePeriodDays || +form.noticePeriodDays <= 0)
      return "Enter valid notice period";
    if (!form.advanceAmount || +form.advanceAmount < 0)
      return "Enter valid advance amount";
    if (!form.dailyRatePerPerson || +form.dailyRatePerPerson <= 0)
      return "Enter valid daily rate";
    return null;
  };

  const submit = async () => {
    const err = validate();
    if (err) return toast.error(err);
    const payload = {
      dailyFoodRate: +form.dailyFoodRate,
      noticePeriodDays: +form.noticePeriodDays,
      advanceAmount: +form.advanceAmount,
      dailyRatePerPerson: +form.dailyRatePerPerson,
    };
    try {
      setSub(true);
      if (existing) {
        await api.patch(`/pricing/${month}`, payload);
        toast.success("Pricing updated ✅");
      } else {
        await api.post("/pricing", { ...payload, billingMonth: month });
        toast.success("Pricing created ✅");
      }
      onSuccess?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSub(false);
    }
  };

  if (pageLoad)
    return (
      <div className="flex justify-center py-10">
        <span
          className="w-6 h-6 border-2 rounded-full animate-spin"
          style={{
            borderColor: "var(--border)",
            borderTopColor: "var(--role-color)",
          }}
        />
      </div>
    );

  return (
    <div className="space-y-4">
      {/* Status banner */}
      <div
        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium"
        style={{
          background: existing
            ? "rgba(16,185,129,0.06)"
            : "rgba(245,158,11,0.06)",
          border: `1px solid ${
            existing ? "rgba(16,185,129,0.2)" : "rgba(245,158,11,0.2)"
          }`,
          color: existing ? "#34d399" : "#fbbf24",
        }}
      >
        {existing ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
        {existing
          ? `Pricing exists for ${month} — editing`
          : `No pricing for ${month} — create new`}
      </div>

      {/* Month */}
      <div>
        <label className="block text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-1.5">
          Billing Month
        </label>
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="w-full rounded-xl px-3 py-2.5 text-sm"
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
          }}
        />
      </div>

      <Input
        name="dailyFoodRate"
        label="Daily Food Rate (₹)"
        type="number"
        placeholder="e.g. 120"
        value={form.dailyFoodRate}
        onChange={handle}
        icon={<Tag />}
      />
      <Input
        name="noticePeriodDays"
        label="Notice Period (days)"
        type="number"
        placeholder="e.g. 30"
        value={form.noticePeriodDays}
        onChange={handle}
      />
      <Input
        name="advanceAmount"
        label="Advance Amount (₹)"
        type="number"
        placeholder="e.g. 3000"
        value={form.advanceAmount}
        onChange={handle}
      />
      <Input
        name="dailyRatePerPerson"
        label="Daily Rate Per Person (₹/day)"
        type="number"
        placeholder="e.g. 400"
        value={form.dailyRatePerPerson}
        onChange={handle}
      />

      <button
        onClick={submit}
        disabled={submitting}
        className="w-full py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-60 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
        style={{ background: existing ? "#10b981" : "var(--role-color)" }}
      >
        {submitting && (
          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        )}
        {submitting
          ? "Saving..."
          : existing
          ? "Update Pricing"
          : "Create Pricing"}
      </button>
    </div>
  );
};

export default PricingForm;
