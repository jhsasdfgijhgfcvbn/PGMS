import { useContext, useCallback, useState, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import * as Icons from "lucide-react";
import {
  Building2,
  LogOut,
  User,
  ChevronRight,
  Bell,
  Sun,
  Moon,
  Menu,
  X,
} from "lucide-react";
import AuthContext from "../../auth/AuthContext";
import { useTheme } from "../../hooks/useTheme";
import { useNotifications } from "../../hooks/useNotifications";
import sidebarConfig from "../../config/sidebarConfig";
import PricingTicker from "../ui/PricingTicker";
import NotificationDropdown from "../ui/NotificationDropdown";
import NotificationDrawer from "../ui/NotificationDrawer";
import NotificationToast from "../ui/NotificationToast";
import { STATIC_BASE } from "../../constants";
import toast from "react-hot-toast";

const OwnerLayout = ({ children }) => {
  const { user, logout } = useContext(AuthContext);
  const { toggle: toggleTheme, isDark } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenu] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false); // NEW
  const bellRef = useRef();

  const {
    unreadCount,
    notifications,
    loading: notifLoading,
    markOneRead,
    refetch: refetchNotifs,
  } = useNotifications();

  const handleBellClick = () => {
    setBellOpen((p) => !p);
    refetchNotifs();
  };
  const markAllRead = () =>
    notifications.forEach((n) => {
      if (!n.read) markOneRead(n.id);
    });
  const sections = sidebarConfig.OWNER ?? [];

  // NEW: open drawer, close dropdown
  const handleViewAll = () => {
    setBellOpen(false);
    setDrawerOpen(true);
  };

  const isActive = useCallback(
    (to) => {
      if (to === "/owner") return location.pathname === "/owner";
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
  const initials = (user?.name ?? user?.username ?? "O")
    .charAt(0)
    .toUpperCase();

  return (
    <div className="h-screen flex bg-[var(--bg-base)] overflow-hidden">
      {/* ── Slim Hover Sidebar (desktop only) ───────────────── */}
      <aside
        className="owner-sidebar hidden md:flex flex-col h-full shrink-0 z-30 relative group/sidebar"
        style={{
          background: "var(--bg-card)",
          borderRight: "1px solid var(--border)",
        }}
      >
        {/* Logo */}
        <div
          className="h-14 flex items-center gap-3 px-3.5 shrink-0"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <div className="w-8 h-8 rounded-xl bg-[var(--role-color)] flex items-center justify-center shrink-0 shadow-lg">
            <Building2 size={16} className="text-white" />
          </div>
          <div className="sidebar-label">
            <p className="font-bold text-sm text-[var(--text-primary)] leading-none">
              PGMS
            </p>
            <p className="text-[10px] text-[var(--text-tertiary)] mt-0.5 uppercase tracking-wider">
              Owner
            </p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-5">
          {sections.map((section, si) => (
            <div key={si}>
              <p className="sidebar-section-title text-[9px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest px-3 mb-1.5">
                {section.title}
              </p>
              <div className="space-y-0.5">
                {section.links.map((link) => {
                  const Icon = Icons[link.icon] ?? Icons.LayoutDashboard;
                  const active = isActive(link.to);
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 group/item ${
                        active
                          ? "bg-[var(--role-muted)] text-[var(--role-color)] font-semibold sidebar-item-active"
                          : "text-[var(--text-secondary)] hover:bg-[var(--role-muted)] hover:text-[var(--role-color)]"
                      }`}
                    >
                      <Icon
                        size={17}
                        className="shrink-0 transition-transform group-hover/item:scale-110"
                      />
                      <span className="sidebar-label truncate">
                        {link.label}
                      </span>
                      {active && (
                        <span className="sidebar-label ml-auto">
                          <ChevronRight size={12} className="opacity-50" />
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User bottom */}
        <div
          className="px-2 py-3 shrink-0"
          style={{ borderTop: "1px solid var(--border)" }}
        >
          <button
            onClick={() => navigate("/profile")}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[var(--role-muted)] transition-colors group/user"
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                className="w-7 h-7 rounded-full object-cover shrink-0"
                alt="avatar"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-[var(--role-color)] flex items-center justify-center text-white text-xs font-bold shrink-0">
                {initials}
              </div>
            )}
            <div className="sidebar-label text-left min-w-0">
              <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                {user?.name ?? "Owner"}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="live-dot w-1.5 h-1.5" />
                <p className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wide">
                  Online
                </p>
              </div>
            </div>
          </button>
        </div>
      </aside>

      {/* ── Main ─────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header
          className="h-14 flex items-center justify-between px-4 md:px-5 shrink-0 z-20"
          style={{
            background: "var(--bg-card)",
            borderBottom: "1px solid var(--border)",
          }}
        >
          {/* Left — mobile hamburger OR desktop greeting */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu((p) => !p)}
              className="md:hidden p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--role-muted)] transition-colors"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div>
              <h1 className="text-sm font-bold text-[var(--text-primary)]">
                {location.pathname === "/owner"
                  ? `Good ${
                      new Date().getHours() < 12
                        ? "morning"
                        : new Date().getHours() < 17
                        ? "afternoon"
                        : "evening"
                    }, ${user?.name?.split(" ")[0] ?? "Owner"} 👋`
                  : ""}
              </h1>
              <p className="text-[11px] text-[var(--text-tertiary)]">
                {new Date().toLocaleDateString("en-IN", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </p>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-1">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--role-muted)] hover:text-[var(--role-color)] transition-colors"
            >
              {isDark ? <Icons.Sun size={17} /> : <Icons.Moon size={17} />}
            </button>

            {/* Bell + Dropdown */}
            <div className="relative" ref={bellRef}>
              <button
                onClick={handleBellClick}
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
                  onMarkAllRead={markAllRead}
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
                <span className="text-sm font-medium text-[var(--text-primary)] hidden sm:block max-w-[100px] truncate">
                  {user?.name ?? "Owner"}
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
                    <p className="text-[11px] text-[var(--text-tertiary)] truncate">
                      {user?.email}
                    </p>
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
          </div>
        </header>

        {/* Mobile nav dropdown */}
        {mobileMenuOpen && (
          <div
            className="md:hidden z-20 animate-slide-down"
            style={{
              background: "var(--bg-card)",
              borderBottom: "1px solid var(--border)",
            }}
          >
            <div className="px-4 py-3 space-y-1 max-h-[70vh] overflow-y-auto">
              {sections
                .flatMap((s) => s.links)
                .map((link) => {
                  const Icon = Icons[link.icon] ?? Icons.LayoutDashboard;
                  const active = isActive(link.to);
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMobileMenu(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                        active
                          ? "bg-[var(--role-muted)] text-[var(--role-color)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--role-muted)] hover:text-[var(--role-color)]"
                      }`}
                    >
                      <Icon size={17} />
                      {link.label}
                    </Link>
                  );
                })}
              <div
                style={{ borderTop: "1px solid var(--border)" }}
                className="pt-2 mt-2"
              >
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-500/10 w-full"
                >
                  <LogOut size={17} /> Logout
                </button>
              </div>
            </div>
          </div>
        )}

        <PricingTicker />

        <main className="flex-1 overflow-y-auto px-4 md:px-6 py-5">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>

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

export default OwnerLayout;
