import { create } from "zustand";

// ---------------------------------------------------------------------------
// Notification type (kept local – not a DB entity)
// ---------------------------------------------------------------------------
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "warning" | "success" | "error";
  read: boolean;
  timestamp: string;
}

// ---------------------------------------------------------------------------
// UI-only state
// Data is now fetched server-side via React Query hooks (useClients, useDeals, etc.)
// ---------------------------------------------------------------------------
interface AppState {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;

  notifications: Notification[];
  markAsRead: (id: string) => void;
  addNotification: (
    notification: Omit<Notification, "id" | "timestamp" | "read">
  ) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // ── Sidebar ─────────────────────────────────────────────────────
  sidebarCollapsed: false,
  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

  // ── Notifications ───────────────────────────────────────────────
  notifications: [
    {
      id: "1",
      title: "Welcome to EGENT",
      message: "Platform initialized. Connect Supabase to start syncing data.",
      type: "info" as const,
      read: false,
      timestamp: new Date().toISOString(),
    },
  ],

  markAsRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),

  addNotification: (input) =>
    set((state) => ({
      notifications: [
        {
          ...input,
          id: crypto.randomUUID(),
          read: false,
          timestamp: new Date().toISOString(),
        },
        ...state.notifications,
      ],
    })),
}));

// ---------------------------------------------------------------------------
// Selectors for derived state
// ---------------------------------------------------------------------------
export const selectUnreadCount = (state: AppState) =>
  state.notifications.filter((n) => !n.read).length;
