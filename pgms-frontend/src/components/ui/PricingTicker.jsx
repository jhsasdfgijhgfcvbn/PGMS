import { useApi } from "../../hooks/useApi";
import { Utensils, Bell, Wallet, UserCheck, Tag } from "lucide-react";

const Item = ({ icon, label, value }) => (
  <div className="flex items-center gap-1.5 whitespace-nowrap">
    <span className="text-[var(--text-tertiary)] [&>svg]:w-3 [&>svg]:h-3">
      {icon}
    </span>
    <span className="text-[11px] text-[var(--text-tertiary)]">{label}:</span>
    <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
      {value}
    </span>
  </div>
);

const PricingTicker = () => {
  const month = new Date().toISOString().slice(0, 7);
  const { data: pricing } = useApi(`/pricing/${month}`, {
    showErrorToast: false,
  });
  if (!pricing) return null;

  return (
    <div
      className="shrink-0 px-4 md:px-6 py-2"
      style={{
        background: "var(--bg-elevated)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div className="flex items-center gap-4 md:gap-6 overflow-x-auto scrollbar-hide">
        <div className="flex items-center gap-1.5 shrink-0">
          <Tag size={11} className="text-[var(--role-color)]" />
          <span className="text-[10px] font-bold text-[var(--role-color)] uppercase tracking-wider">
            {month}
          </span>
        </div>
        <div className="flex items-center gap-4 md:gap-6">
          <Item
            icon={<Utensils />}
            label="Food"
            value={`₹${pricing.dailyFoodRate}/day`}
          />
          <Item
            icon={<Bell />}
            label="Notice"
            value={`${pricing.noticePeriodDays}d`}
          />
          <Item
            icon={<Wallet />}
            label="Advance"
            value={`₹${pricing.advanceAmount}`}
          />
          <Item
            icon={<UserCheck />}
            label="Daily Rate"
            value={`₹${pricing.dailyRatePerPerson}/day`}
          />
        </div>
      </div>
    </div>
  );
};

export default PricingTicker;
