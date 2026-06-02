import { useState } from "react";
import { User, Mail, Phone, Lock, IndianRupee } from "lucide-react";
import Input from "../ui/Input";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

const CreateTenantForm = ({ onSuccess }) => {
  const [form, setForm] = useState({
    username: "",
    password: "",
    email: "",
    tenantName: "",
    phone: "",
    advanceAmount: "",
    tenantType: "MONTHLY",
  });
  const [loading, setLoading] = useState(false);

  const handle = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({
      ...p,
      [name]: value,
      ...(name === "tenantType" && value === "DAILY"
        ? { advanceAmount: "" }
        : {}),
    }));
  };

  const submit = async () => {
    if (!form.username || !form.password || !form.tenantName || !form.phone)
      return toast.error("Fill all required fields");
    if (form.tenantType === "MONTHLY" && !form.advanceAmount)
      return toast.error("Advance amount required for monthly tenant");
    try {
      setLoading(true);
      const payload = {
        ...form,
        ...(form.tenantType === "MONTHLY"
          ? { advanceAmount: +form.advanceAmount }
          : {}),
      };
      const res = await api.post("/warden/tenants", payload);
      toast.success("Tenant created — assign a bed next ✅");
      onSuccess?.(res.data.tenantId, form.tenantType);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <Input
        name="username"
        label="Username"
        placeholder="tenant_raj"
        value={form.username}
        onChange={handle}
        icon={<User />}
      />
      <Input
        name="password"
        label="Password"
        type="password"
        placeholder="Min. 8 chars"
        value={form.password}
        onChange={handle}
        icon={<Lock />}
      />
      <Input
        name="email"
        label="Email"
        type="email"
        placeholder="raj@example.com"
        value={form.email}
        onChange={handle}
        icon={<Mail />}
      />
      <Input
        name="tenantName"
        label="Full Name"
        placeholder="Raj Kumar"
        value={form.tenantName}
        onChange={handle}
        icon={<User />}
      />
      <Input
        name="phone"
        label="Phone"
        placeholder="9876543210"
        value={form.phone}
        onChange={handle}
        icon={<Phone />}
      />

      {/* Tenant type toggle */}
      <div>
        <label className="block text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-2">
          Tenant Type
        </label>
        <div className="grid grid-cols-2 gap-2">
          {["MONTHLY", "DAILY"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() =>
                setForm((p) => ({
                  ...p,
                  tenantType: t,
                  ...(t === "DAILY" ? { advanceAmount: "" } : {}),
                }))
              }
              className="py-2.5 rounded-xl text-sm font-bold border-2 transition-all"
              style={{
                borderColor:
                  form.tenantType === t ? "var(--role-color)" : "var(--border)",
                background:
                  form.tenantType === t
                    ? "var(--role-muted)"
                    : "var(--bg-elevated)",
                color:
                  form.tenantType === t
                    ? "var(--role-color)"
                    : "var(--text-tertiary)",
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {form.tenantType === "MONTHLY" && (
        <Input
          name="advanceAmount"
          label="Advance Amount (₹)"
          type="number"
          placeholder="e.g. 3000"
          value={form.advanceAmount}
          onChange={handle}
          icon={<IndianRupee />}
        />
      )}

      {form.tenantType === "DAILY" && (
        <div
          className="rounded-xl px-3 py-2.5 text-xs"
          style={{
            background: "rgba(139,92,246,0.06)",
            border: "1px solid rgba(139,92,246,0.15)",
            color: "#a78bfa",
          }}
        >
          Daily tenants are billed at exit: total days × daily rate. No advance
          required.
        </div>
      )}

      <button
        onClick={submit}
        disabled={loading}
        className="w-full py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-60 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity mt-2"
        style={{ background: "var(--role-color)" }}
      >
        {loading && (
          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        )}
        {loading ? "Creating..." : "Create Tenant"}
      </button>
    </div>
  );
};

export default CreateTenantForm;
