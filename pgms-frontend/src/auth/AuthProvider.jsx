import { useState, useEffect } from "react";
import AuthContext from "./AuthContext";
import { jwtDecode } from "jwt-decode";
import api from "../api/axios";

import Modal from "../components/ui/Modal";
import ChangePassword from "../pages/ChangePassword";
import { getErrorMessage } from "../utils/getErrorMessage";

const AuthProvider = ({ children }) => {
  // LAZY INITIALIZATION: Runs synchronously before the first render!
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    const storedUser = JSON.parse(localStorage.getItem("user"));

    if (!token || !storedUser) return null;

    try {
      const decoded = jwtDecode(token);
      const now = Date.now() / 1000;

      if (decoded.exp < now) {
        localStorage.clear();
        return null; // Token expired
      }
      return storedUser; // Valid user
    } catch {
      localStorage.clear();
      return null;
    }
  });

  const [showPasswordModal, setShowPasswordModal] = useState(false);

  useEffect(() => {
    if (user?.token) {
      refreshUser();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ================= LOGIN =================
  const login = (
    token,
    roleFromBackend,
    firstLogin,
    nameFromBackend,
    profileImage,
    tenantType
  ) => {
    localStorage.setItem("token", token);
    localStorage.setItem("firstLogin", firstLogin);

    const decoded = jwtDecode(token);

    const userData = {
      token,
      role: roleFromBackend ?? decoded.role,
      exp: decoded.exp,
      firstLogin,
      name: nameFromBackend,
      profileImage,
      tenantType,
    };

    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);

    if (firstLogin) {
      setShowPasswordModal(true);
    }
  };

  // ================= LOGOUT =================
  const logout = () => {
    localStorage.clear();
    setUser(null);
    window.location.href = "/";
  };

  // ================= GLOBAL REFRESH =================
  const refreshUser = async () => {
    try {
      const res = await api.get("/profile");
      setUser((prev) => {
        const updatedUser = { ...prev, ...res.data };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        return updatedUser;
      });
    } catch (err) {
      // If 401, interceptor already handles logout
      // For other errors, just keep existing user data — don't crash
      console.error("Profile refresh failed:", getErrorMessage(err));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}

      {/* PASSWORD MODAL */}
      {showPasswordModal && (
        <Modal title="Set New Password" onClose={() => {}}>
          <ChangePassword
            showCancel={false}
            onSuccess={() => {

              setUser((prev) => ({
                ...prev,
                firstLogin: false,
              }));

              setShowPasswordModal(false);
            }}
          />
        </Modal>
      )}
    </AuthContext.Provider>
  );
};

export default AuthProvider;