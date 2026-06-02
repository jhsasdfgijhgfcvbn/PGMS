import { useState } from "react";
import { User, Mail, Phone, Lock } from "lucide-react";
import Input from "../ui/Input";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

const CreateWardenForm = ({ onSuccess }) => {
  const [form, setForm] = useState({
    username: "",
    password: "",
    email: "",
    name: "",
    phone: "",
    status: "ACTIVE",
  });
  const [loading, setLoading] = useState(false);

  const handle = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password || !form.name)
      return toast.error("Fill required fields");
    if (form.phone.length !== 10) return toast.error("Phone must be 10 digits");
    if (!form.email.includes("@")) return toast.error("Invalid email");
    try {
      setLoading(true);
      await api.post("/owner/wardens", form);
      toast.success("Warden account created ✅");
      onSuccess?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <Input
        name="username"
        label="Username"
        placeholder="warden_ravi"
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
        placeholder="warden@example.com"
        value={form.email}
        onChange={handle}
        icon={<Mail />}
      />
      <Input
        name="name"
        label="Full Name"
        placeholder="Ravi Kumar"
        value={form.name}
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
        maxLength={10}
      />

      <div>
        <label className="block text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-1.5">
          Status
        </label>
        <select
          name="status"
          value={form.status}
          onChange={handle}
          className="w-full rounded-xl px-3 py-2.5 text-sm"
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
          }}
        >
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-60 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity mt-2"
        style={{ background: "var(--role-color)" }}
      >
        {loading && (
          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        )}
        {loading ? "Creating..." : "Create Warden"}
      </button>
    </form>
  );
};

export default CreateWardenForm;
