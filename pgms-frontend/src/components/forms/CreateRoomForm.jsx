import { useState } from "react";
import { BedDouble, Hash, IndianRupee } from "lucide-react";
import Input from "../ui/Input";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

const CreateRoomForm = ({ onSuccess }) => {
  const [form, setForm] = useState({
    roomNumber: "",
    sharingCapacity: "",
    rentPerBed: "",
  });
  const [loading, setLoading] = useState(false);

  const handle = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.roomNumber || !form.sharingCapacity || !form.rentPerBed)
      return toast.error("Fill all fields");
    if (+form.sharingCapacity <= 0)
      return toast.error("Invalid sharing capacity");
    if (+form.rentPerBed <= 0) return toast.error("Invalid rent");
    try {
      setLoading(true);
      await api.post("/owner/rooms", {
        roomNumber: form.roomNumber,
        sharingCapacity: +form.sharingCapacity,
        rentPerBed: +form.rentPerBed,
      });
      toast.success("Room created ✅");
      onSuccess?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Input
        name="roomNumber"
        label="Room Number"
        placeholder="e.g. G1"
        value={form.roomNumber}
        onChange={handle}
        icon={<Hash />}
      />
      <Input
        name="sharingCapacity"
        label="Sharing Capacity"
        type="number"
        placeholder="e.g. 3"
        value={form.sharingCapacity}
        onChange={handle}
        icon={<BedDouble />}
      />
      <Input
        name="rentPerBed"
        label="Rent Per Bed (₹)"
        type="number"
        placeholder="e.g. 4500"
        value={form.rentPerBed}
        onChange={handle}
        icon={<IndianRupee />}
      />
      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-60 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
        style={{ background: "var(--role-color)" }}
      >
        {loading && (
          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        )}
        {loading ? "Creating..." : "Create Room"}
      </button>
    </form>
  );
};

export default CreateRoomForm;
