/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect, useCallback, useContext } from "react";
import api from "../api/axios";
import AuthContext from "../auth/AuthContext";

const POLL_INTERVAL = 30000;

export const useNotifications = () => {
  const { user } = useContext(AuthContext);
  const [summary, setSummary] = useState({ unreadCount: 0, notifications: [] });
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const fetchSummary = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.get("/notifications/summary");
      setSummary(res.data);
    } catch {
      /* silent — don't interrupt UX */
    }
  }, [user]);

  useEffect(() => {
    fetchSummary();
    const id = setInterval(fetchSummary, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [fetchSummary]);

  const markAllRead = useCallback(async () => {
    try {
      await api.put("/notifications/read-all");
      setSummary((prev) => ({
        ...prev,
        unreadCount: 0,
        notifications: prev.notifications.map((n) => ({ ...n, read: true })),
      }));
    } catch {
      /* silent */
    }
  }, []);

  const markOneRead = useCallback(async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setSummary((prev) => ({
        ...prev,
        unreadCount: Math.max(0, prev.unreadCount - 1),
        notifications: prev.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n
        ),
      }));
    } catch {
      /* silent */
    }
  }, []);

  const openDrawer = useCallback(() => {
    setDrawerOpen(true);
    setLoading(true);
    api
      .get("/notifications?page=0")
      .then((res) => {
        setSummary((prev) => ({ ...prev, notifications: res.data }));
        markAllRead();
      })
      .finally(() => setLoading(false));
  }, [markAllRead]);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  return {
    unreadCount: summary.unreadCount,
    notifications: summary.notifications,
    loading,
    drawerOpen,
    openDrawer,
    closeDrawer,
    markOneRead,
    refetch: fetchSummary,
  };
};
