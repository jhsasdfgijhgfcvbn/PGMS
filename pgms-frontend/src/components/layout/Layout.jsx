import { useContext, useEffect } from "react";
import { useLocation } from "react-router-dom";
import AuthContext from "../../auth/AuthContext";
import OwnerLayout from "./OwnerLayout";
import WardenLayout from "./WardenLayout";
import TenantLayout from "./TenantLayout";

const Layout = ({ children }) => {
  const { user } = useContext(AuthContext);
  const location = useLocation();

  // Apply role class to root for CSS variable switching
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("role-owner", "role-warden", "role-tenant");
    if (user?.role) root.classList.add(`role-${user.role.toLowerCase()}`);
  }, [user?.role]);

  if (!user) return null;

  const Wrapper =
    {
      OWNER: OwnerLayout,
      WARDEN: WardenLayout,
      TENANT: TenantLayout,
    }[user.role] ?? OwnerLayout;

  return (
    <Wrapper>
      <div key={location.pathname} className="page-enter">
        {children}
      </div>
    </Wrapper>
  );
};

export default Layout;
