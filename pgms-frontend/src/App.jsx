import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import { Toaster } from "react-hot-toast";
import AuthProvider from "./auth/AuthProvider";
import ProtectedRoute from "./auth/ProtectedRoute";
import Layout from "./components/layout/Layout";

// ── Common ───────────────────────────────────────────
const Login = lazy(() => import("./pages/Login"));
const ChangePassword = lazy(() => import("./pages/ChangePassword"));
const Profile = lazy(() => import("./pages/Profile"));

// ── Owner ────────────────────────────────────────────
const OwnerHome = lazy(() => import("./pages/owner/OwnerHome"));
const OwnerTenants = lazy(() => import("./pages/owner/OwnerTenants"));
const OwnerWardens = lazy(() => import("./pages/owner/OwnerWardens"));
const OwnerRooms = lazy(() => import("./pages/owner/OwnerRooms"));
const OwnerFinance = lazy(() => import("./pages/owner/OwnerFinance"));
const MonthlyRents = lazy(() => import("./pages/owner/MonthlyRents"));
const FinalSettlements = lazy(() => import("./pages/owner/FinalSettlements"));
const AuditLog = lazy(() => import("./pages/owner/AuditLog"));

// ── Warden ───────────────────────────────────────────
const WardenHome = lazy(() => import("./pages/warden/WardenHome"));
const WardenRooms = lazy(() => import("./pages/warden/WardenRooms"));
const WardenRoomBeds = lazy(() => import("./pages/warden/WardenRoomBeds"));
const WardenTenants = lazy(() => import("./pages/warden/WardenTenants"));
const WardenAbsences = lazy(() => import("./pages/warden/WardenAbsences"));
const WardenComplaints = lazy(() => import("./pages/warden/WardenComplaints"));
const WardenBedChanges = lazy(() => import("./pages/warden/WardenBedChanges"));

// ── Tenant ───────────────────────────────────────────
const TenantHome = lazy(() => import("./pages/tenant/TenantHome"));
const TenantRents = lazy(() => import("./pages/tenant/TenantRents"));
const FinalSettlement = lazy(() => import("./pages/tenant/FinalSettlement"));
const TenantAbsence = lazy(() => import("./pages/tenant/TenantAbsence"));
const TenantComplaints = lazy(() => import("./pages/tenant/TenantComplaints"));
const TenantBedChange = lazy(() => import("./pages/tenant/TenantBedChange"));
const TenantExit = lazy(() => import("./pages/tenant/TenantExit"));
const TenantRequests = lazy(() => import("./pages/tenant/TenantRequests"));

// ── Loader ───────────────────────────────────────────
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-[var(--bg-base)]">
    <div className="flex flex-col items-center gap-3">
      <div className="w-8 h-8 border-2 border-slate-200 dark:border-slate-700 border-t-[var(--role-color)] rounded-full animate-spin" />
      <p className="text-xs text-slate-400 dark:text-slate-500">Loading...</p>
    </div>
  </div>
);

const Wrap = ({ children }) => (
  <Suspense fallback={<PageLoader />}>{children}</Suspense>
);

const AuthRoute = ({ role, children }) => (
  <ProtectedRoute role={role}>
    <Layout>
      <Wrap>{children}</Wrap>
    </Layout>
  </ProtectedRoute>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              borderRadius: "12px",
              background: "#0d0d1a",
              color: "#f0f0ff",
              fontSize: "13px",
              padding: "10px 14px",
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            },
            success: { iconTheme: { primary: "#10b981", secondary: "#fff" } },
            error: { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
          }}
        />
        <Routes>
          {/* ── Public ── */}
          <Route
            path="/"
            element={
              <Wrap>
                <Login />
              </Wrap>
            }
          />
          <Route
            path="/change-password"
            element={
              <ProtectedRoute>
                <Wrap>
                  <ChangePassword />
                </Wrap>
              </ProtectedRoute>
            }
          />

          {/* ── All roles ── */}
          <Route
            path="/profile"
            element={
              <AuthRoute>
                <Profile />
              </AuthRoute>
            }
          />

          {/* ── Owner ── */}
          <Route
            path="/owner"
            element={
              <AuthRoute role="OWNER">
                <OwnerHome />
              </AuthRoute>
            }
          />
          <Route
            path="/owner/tenants"
            element={
              <AuthRoute role="OWNER">
                <OwnerTenants />
              </AuthRoute>
            }
          />
          <Route
            path="/owner/wardens"
            element={
              <AuthRoute role="OWNER">
                <OwnerWardens />
              </AuthRoute>
            }
          />
          <Route
            path="/owner/rooms"
            element={
              <AuthRoute role="OWNER">
                <OwnerRooms />
              </AuthRoute>
            }
          />
          <Route
            path="/owner/finance"
            element={
              <AuthRoute role="OWNER">
                <OwnerFinance />
              </AuthRoute>
            }
          />
          <Route
            path="/owner/rent/monthly"
            element={
              <AuthRoute role="OWNER">
                <MonthlyRents />
              </AuthRoute>
            }
          />
          <Route
            path="/owner/rent/final"
            element={
              <AuthRoute role="OWNER">
                <FinalSettlements />
              </AuthRoute>
            }
          />
          <Route
            path="/owner/audit"
            element={
              <AuthRoute role="OWNER">
                <AuditLog />
              </AuthRoute>
            }
          />
          {/* RentHub removed — redirect to Finance */}
          <Route
            path="/owner/rent"
            element={<Navigate to="/owner/finance" replace />}
          />

          {/* ── Warden ── */}
          <Route
            path="/warden"
            element={
              <AuthRoute role="WARDEN">
                <WardenHome />
              </AuthRoute>
            }
          />
          <Route
            path="/warden/rooms"
            element={
              <AuthRoute role="WARDEN">
                <WardenRooms />
              </AuthRoute>
            }
          />
          <Route
            path="/warden/rooms/:roomId"
            element={
              <AuthRoute role="WARDEN">
                <WardenRoomBeds />
              </AuthRoute>
            }
          />
          <Route
            path="/warden/tenants"
            element={
              <AuthRoute role="WARDEN">
                <WardenTenants />
              </AuthRoute>
            }
          />
          <Route
            path="/warden/absences"
            element={
              <AuthRoute role="WARDEN">
                <WardenAbsences />
              </AuthRoute>
            }
          />
          <Route
            path="/warden/complaints"
            element={
              <AuthRoute role="WARDEN">
                <WardenComplaints />
              </AuthRoute>
            }
          />
          <Route
            path="/warden/bed-change"
            element={
              <AuthRoute role="WARDEN">
                <WardenBedChanges />
              </AuthRoute>
            }
          />
          {/* WardenRequests removed — direct links instead */}
          <Route
            path="/warden/requests"
            element={<Navigate to="/warden/complaints" replace />}
          />

          {/* ── Tenant ── */}
          <Route
            path="/tenant"
            element={
              <AuthRoute role="TENANT">
                <TenantHome />
              </AuthRoute>
            }
          />
          <Route
            path="/tenant/rents"
            element={
              <AuthRoute role="TENANT">
                <TenantRents />
              </AuthRoute>
            }
          />
          <Route
            path="/tenant/final-settlement"
            element={
              <AuthRoute role="TENANT">
                <FinalSettlement />
              </AuthRoute>
            }
          />
          <Route
            path="/tenant/absence"
            element={
              <AuthRoute role="TENANT">
                <TenantAbsence />
              </AuthRoute>
            }
          />
          <Route
            path="/tenant/requests"
            element={
              <AuthRoute role="TENANT">
                <TenantRequests />
              </AuthRoute>
            }
          />
          <Route
            path="/tenant/complaints"
            element={
              <AuthRoute role="TENANT">
                <TenantComplaints />
              </AuthRoute>
            }
          />
          <Route
            path="/tenant/bed-change"
            element={
              <AuthRoute role="TENANT">
                <TenantBedChange />
              </AuthRoute>
            }
          />
          <Route
            path="/tenant/exit"
            element={
              <AuthRoute role="TENANT">
                <TenantExit />
              </AuthRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
