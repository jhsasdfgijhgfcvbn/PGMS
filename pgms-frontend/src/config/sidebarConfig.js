const sidebarConfig = {
  OWNER: [
    {
      title: "Overview",
      links: [{ label: "Dashboard", to: "/owner", icon: "LayoutDashboard" }],
    },
    {
      title: "Management",
      links: [
        { label: "Tenants", to: "/owner/tenants", icon: "Users" },
        { label: "Wardens", to: "/owner/wardens", icon: "UserCog" },
        { label: "Rooms", to: "/owner/rooms", icon: "BedDouble" },
      ],
    },
    {
      title: "Finance",
      links: [
        { label: "Finance", to: "/owner/finance", icon: "IndianRupee" },
        {
          label: "Monthly Rents",
          to: "/owner/rent/monthly",
          icon: "CalendarDays",
        },
        { label: "Final Settlements", to: "/owner/rent/final", icon: "LogOut" },
      ],
    },
    {
      title: "System",
      links: [{ label: "Audit Log", to: "/owner/audit", icon: "Shield" }],
    },
  ],

  // Warden uses TopNav — this config drives the top nav tabs
  WARDEN: [
    {
      title: "Main",
      links: [
        { label: "Dashboard", to: "/warden", icon: "LayoutDashboard" },
        { label: "Tenants", to: "/warden/tenants", icon: "Users" },
        { label: "Rooms", to: "/warden/rooms", icon: "BedDouble" },
      ],
    },
    {
      title: "Requests",
      links: [
        {
          label: "Complaints",
          to: "/warden/complaints",
          icon: "MessageSquare",
        },
        { label: "Absences", to: "/warden/absences", icon: "CalendarOff" },
        { label: "Bed Changes", to: "/warden/bed-change", icon: "RefreshCw" },
      ],
    },
  ],

  // Tenant uses BottomNav
  TENANT: [
    {
      title: "Main",
      links: [
        { label: "Home", to: "/tenant", icon: "Home" },
        { label: "Rents", to: "/tenant/rents", icon: "IndianRupee" },
        { label: "Requests", to: "/tenant/complaints", icon: "MessageSquare" },
        { label: "Profile", to: "/profile", icon: "User" },
      ],
    },
    // Sub-pages (not in bottom nav, accessible from Home or pages)
    {
      title: "More",
      links: [
        { label: "Absence", to: "/tenant/absence", icon: "CalendarOff" },
        { label: "Bed Change", to: "/tenant/bed-change", icon: "RefreshCw" },
        { label: "Exit", to: "/tenant/exit", icon: "LogOut" },
        {
          label: "Final Settlement",
          to: "/tenant/final-settlement",
          icon: "FileText",
        },
      ],
    },
  ],
};

export default sidebarConfig;
