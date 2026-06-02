import { useContext, useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  IndianRupee,
  MessageSquare,
  User,
  Bell,
  Sun,
  Moon,
  Building2,
  ChevronLeft,
  LogOut,
} from "lucide-react";
import AuthContext from "../../auth/AuthContext";
import { useTheme } from "../../hooks/useTheme";
import { useNotifications } from "../../hooks/useNotifications";
import NotificationDropdown from "../ui/NotificationDropdown";
import NotificationDrawer from "../ui/NotificationDrawer";
import NotificationToast from "../ui/NotificationToast";
import { STATIC_BASE } from "../../constants";
import toast from "react-hot-toast";

const BOTTOM_TABS = [
  { label: "Home", to: "/tenant", icon: Home },
  { label: "Rents", to: "/tenant/rents", icon: IndianRupee },
  { label: "Requests", to: "/tenant/requests", icon: MessageSquare },
  { label: "Profile", to: "/profile", icon: User },
];

const MAIN_TAB_PATHS = [
  "/tenant",
  "/tenant/rents",
  "/tenant/requests",
  "/profile",
];

const REQUEST_SUB_PATHS = [
  "/tenant/complaints",
  "/tenant/absence",
  "/tenant/bed-change",
];

const getActiveTab = (pathname) => {
  if (pathname === "/tenant") return "/tenant";
  if (pathname === "/tenant/rents") return "/tenant/rents";
  if (pathname === "/profile") return "/profile";
  if (pathname === "/tenant/requests" || REQUEST_SUB_PATHS.includes(pathname))
    return "/tenant/requests";
  return null;
};

const PAGE_TITLES = {
  "/tenant/complaints": "Complaints",
  "/tenant/absence": "Absence",
  "/tenant/bed-change": "Bed Change",
  "/tenant/exit": "Exit",
  "/tenant/final-settlement": "Final Settlement",
  "/tenant/requests": "Requests",
  "/tenant/rents": "My Rents",
  "/profile": "My Profile",
};

const TenantLayout = ({ children }) => {
  const { user, logout } = useContext(AuthContext);
  const { toggle: toggleTheme, isDark } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const {
    unreadCount,
    notifications,
    loading: notifLoading,
    markOneRead,
    refetch: refetchNotifs,
  } = useNotifications();

  const [bellOpen, setBellOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false); // NEW
  const profileRef = useRef();

  // Close profile dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const activeTab = getActiveTab(location.pathname);
  const isMainTab = MAIN_TAB_PATHS.includes(location.pathname);
  const showBack = !isMainTab;
  const pageTitle = PAGE_TITLES[location.pathname] ?? "";

  // NEW: open drawer, close dropdown
  const handleViewAll = () => {
    setBellOpen(false);
    setDrawerOpen(true);
  };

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
  const initials = (user?.name ?? "T").charAt(0).toUpperCase();

  return (
    <div className="h-screen flex flex-col bg-[var(--bg-base)] overflow-hidden">
      {/* ── Topbar ─────────────────────────────────────────────── */}
      <header
        className="h-14 flex items-center justify-between px-4 shrink-0 z-20"
        style={{
          background: "var(--bg-card)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        {/* Left */}
        <div className="flex items-center gap-3">
          {showBack ? (
            <button
              onClick={() => navigate(-1)}
              className="p-1.5 rounded-xl hover:bg-[var(--role-muted)] transition-colors text-[var(--text-secondary)]"
            >
              <ChevronLeft size={20} />
            </button>
          ) : (
            <div className="w-8 h-8 rounded-xl bg-[var(--role-color)] flex items-center justify-center shadow-lg">
              <Building2 size={16} className="text-white" />
            </div>
          )}
          <div>
            {showBack ? (
              <h1 className="text-sm font-bold text-[var(--text-primary)]">
                {pageTitle}
              </h1>
            ) : (
              <>
                <p className="text-sm font-bold text-[var(--text-primary)] leading-none">
                  PGMS
                </p>
                <p className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">
                  {user?.tenantType === "DAILY" ? "Daily Plan" : "Monthly Plan"}
                </p>
              </>
            )}
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-1">
          {!showBack && (
            <span
              className={`badge text-[10px] font-bold mr-1 ${
                user?.tenantType === "DAILY"
                  ? "bg-violet-500/10 text-violet-500"
                  : "bg-blue-500/10 text-blue-500"
              }`}
            >
              {user?.tenantType ?? "MONTHLY"}
            </span>
          )}

          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--role-muted)] transition-colors"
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
              className="p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--role-muted)] transition-colors"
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
          <div className="relative ml-1" ref={profileRef}>
            <button
              onClick={() => setProfileOpen((p) => !p)}
              className="hover:opacity-80 transition-opacity"
            >
              {imageUrl ? (
                <img
                  src={imageUrl}
                  className="w-8 h-8 rounded-full object-cover border-2 border-[var(--role-color)]"
                  alt="avatar"
                />
              ) : (
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ background: "var(--role-color)" }}
                >
                  {initials}
                </div>
              )}
            </button>

            {profileOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-48 rounded-2xl shadow-2xl z-50 animate-scale-in overflow-hidden"
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                }}
              >
                <div
                  className="px-4 py-3"
                  style={{ borderBottom: "1px solid var(--border)" }}
                >
                  <div className="flex items-center gap-2.5">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        className="w-9 h-9 rounded-full object-cover shrink-0"
                        alt=""
                      />
                    ) : (
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                        style={{ background: "var(--role-color)" }}
                      >
                        {initials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--text-primary)] truncate">
                        {user?.name}
                      </p>
                      <p className="text-[10px] text-[var(--text-tertiary)]">
                        {user?.tenantType === "DAILY"
                          ? "Daily Plan"
                          : "Monthly Plan"}
                      </p>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    navigate("/profile");
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[var(--text-secondary)] hover:bg-[var(--role-muted)] hover:text-[var(--role-color)] transition-colors"
                >
                  <User size={14} /> My Profile
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/10 transition-colors"
                >
                  <LogOut size={14} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── Content ──────────────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto px-4 py-4 pb-24">{children}</main>

      {/* ── Bottom Nav ───────────────────────────────────────── */}
      <nav className="bottom-nav fixed bottom-0 left-0 right-0 z-30 flex items-center px-2">
        {BOTTOM_TABS.filter(
          (tab) => !(tab.to === "/tenant/rents" && user?.tenantType === "DAILY")
        ).map((tab) => {
          const active = activeTab === tab.to;
          const Icon = tab.icon;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={`bottom-nav-item flex-1 flex flex-col items-center justify-center py-2 gap-0.5 rounded-xl transition-all ${
                active ? "active" : ""
              }`}
            >
              <div
                className={`bottom-nav-icon p-1.5 rounded-xl transition-all ${
                  active
                    ? "bg-[var(--role-muted)] text-[var(--role-color)]"
                    : "text-[var(--text-tertiary)]"
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
              </div>
              <span
                className={`text-[10px] font-medium transition-colors ${
                  active
                    ? "text-[var(--role-color)]"
                    : "text-[var(--text-tertiary)]"
                }`}
              >
                {tab.label}
              </span>
              <div className="bottom-nav-dot w-1 h-1 rounded-full bg-[var(--role-color)]" />
            </Link>
          );
        })}
      </nav>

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

export default TenantLayout;
