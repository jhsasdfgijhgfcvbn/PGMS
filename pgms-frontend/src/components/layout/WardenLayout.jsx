import { useContext, useCallback, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import * as Icons from "lucide-react";
import {
  Bell,
  Sun,
  Moon,
  User,
  LogOut,
  Menu,
  X,
  Building2,
} from "lucide-react";
import AuthContext from "../../auth/AuthContext";
import { useTheme } from "../../hooks/useTheme";
import { useNotifications } from "../../hooks/useNotifications";
import sidebarConfig from "../../config/sidebarConfig";
import NotificationDropdown from "../ui/NotificationDropdown";
import NotificationDrawer from "../ui/NotificationDrawer";
import NotificationToast from "../ui/NotificationToast";
import PricingTicker from "../ui/PricingTicker";
import { STATIC_BASE } from "../../constants";
import toast from "react-hot-toast";

const WardenLayout = ({ children }) => {
  const { user, logout } = useContext(AuthContext);
  const { toggle: toggleTheme, isDark } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false); // NEW

  const {
    unreadCount,
    notifications,
    loading: notifLoading,
    markOneRead,
    refetch: refetchNotifs,
  } = useNotifications();

  const allLinks = (sidebarConfig.WARDEN ?? []).flatMap((s) => s.links);

  // NEW: open drawer, close dropdown
  const handleViewAll = () => {
    setBellOpen(false);
    setDrawerOpen(true);
  };

  // Fixed: was missing useCallback in original
  const isActive = useCallback(
    (to) => {
      if (to === "/warden") return location.pathname === "/warden";
      return location.pathname === to || location.pathname.startsWith(to + "/");
    },
    [location.pathname]
  );

  const handleLogout = () => {
    toast.success("Logged out");
    setTimeout(() => {
      logout();
      navigate("/");
    }, 400);
  };

  const imageUrl = user?.profileImage
    ? `${STATIC_BASE}/${user.profileImage}`
    : null;
  const initials = (user?.name ?? "W").charAt(0).toUpperCase();

  return (
    <div className="h-screen flex flex-col bg-[var(--bg-base)] overflow-hidden">
      {/* ── Top Nav Bar ──────────────────────────────────────── */}
      <header
        className="shrink-0 z-30"
        style={{
          background: "var(--bg-card)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        {/* Brand + Actions row */}
        <div className="flex items-center justify-between px-4 md:px-6 h-14">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[var(--role-color)] flex items-center justify-center shadow-lg">
              <Building2 size={16} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-sm text-[var(--text-primary)] leading-none">
                PGMS
              </p>
              <p className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">
                Warden
              </p>
            </div>
          </div>

          {/* Desktop nav tabs */}
          <nav className="hidden md:flex items-center gap-1 h-full">
            {allLinks.map((link) => {
              const Icon = Icons[link.icon] ?? Icons.LayoutDashboard;
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`top-nav-item flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? "text-[var(--role-color)] bg-[var(--role-muted)] active"
                      : "text-[var(--text-secondary)] hover:text-[var(--role-color)] hover:bg-[var(--role-muted)]"
                  }`}
                >
                  <Icon size={15} className="shrink-0" />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--role-muted)] hover:text-[var(--role-color)] transition-colors"
            >
              {isDark ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            {/* Bell + Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setBellOpen((p) => !p);
                  refetchNotifs();
                }}
                className="relative p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--role-muted)] hover:text-[var(--role-color)] transition-colors"
              >
                <Bell size={17} />
                {unreadCount > 0 && <span className="notif-dot" />}
              </button>
              {bellOpen && (
                <NotificationDropdown
                  notifications={notifications}
                  loading={notifLoading}
                  unreadCount={unreadCount}
                  onClose={() => setBellOpen(false)}
                  onMarkAllRead={() =>
                    notifications.forEach((n) => markOneRead(n.id))
                  }
                  onMarkOneRead={markOneRead}
                  onViewAll={handleViewAll} // NEW
                />
              )}
            </div>

            {/* Profile */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen((p) => !p)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-[var(--role-muted)] transition-colors"
              >
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    className="w-7 h-7 rounded-full object-cover"
                    alt="avatar"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[var(--role-color)] flex items-center justify-center text-white text-xs font-bold">
                    {initials}
                  </div>
                )}
                <span className="hidden sm:block text-sm font-medium text-[var(--text-primary)] max-w-[90px] truncate">
                  {user?.name ?? "Warden"}
                </span>
              </button>
              {profileOpen && (
                <div
                  className="absolute right-0 top-full mt-1.5 w-48 rounded-xl shadow-2xl z-50 animate-scale-in overflow-hidden"
                  style={{
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                  }}
                >
                  <div
                    className="px-3 py-2.5"
                    style={{ borderBottom: "1px solid var(--border)" }}
                  >
                    <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {user?.name}
                    </p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="live-dot" />
                      <p className="text-[10px] text-[var(--text-tertiary)]">
                        Warden · Online
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/profile");
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-[var(--text-secondary)] hover:bg-[var(--role-muted)] hover:text-[var(--role-color)] transition-colors"
                  >
                    <User size={14} /> My Profile
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-red-500 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut size={14} /> Logout
                  </button>
                </div>
              )}
            </div>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen((p) => !p)}
              className="md:hidden p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--role-muted)] transition-colors"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile nav dropdown */}
        {mobileMenuOpen && (
          <div
            className="md:hidden px-4 py-2 space-y-1 animate-slide-down"
            style={{ borderTop: "1px solid var(--border)" }}
          >
            {allLinks.map((link) => {
              const Icon = Icons[link.icon] ?? Icons.LayoutDashboard;
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? "text-[var(--role-color)] bg-[var(--role-muted)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--role-muted)] hover:text-[var(--role-color)]"
                  }`}
                >
                  <Icon size={16} />
                  {link.label}
                </Link>
              );
            })}
          </div>
        )}
      </header>

      <PricingTicker />

      {/* ── Content ──────────────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto px-4 md:px-6 py-5">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>

      {/* ── Notification Drawer (full history) ── */}
      {drawerOpen && (
        <NotificationDrawer
          notifications={notifications}
          loading={notifLoading}
          unreadCount={unreadCount}
          onClose={() => setDrawerOpen(false)}
          onMarkRead={markOneRead}
        />
      )}

      <NotificationToast />
    </div>
  );
};

export default WardenLayout;
