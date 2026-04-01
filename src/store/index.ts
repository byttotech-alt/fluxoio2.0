import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { applyThemeColors } from '@/lib/themes';

interface ThemeState {
  mode: 'light' | 'dark';
  accentPrimary: string;
  accentSecondary: string;
  segments: string[];
  activeSegment: string;
  toggleMode: () => void;
  setMode: (mode: 'light' | 'dark') => void;
  setAccentColors: (primary: string, secondary: string) => void;
  setSegments: (segments: string[]) => void;
  setActiveSegment: (segment: string) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'dark',
      accentPrimary: '#6C63FF',
      accentSecondary: '#4F8EF7',
      segments: ['empresarial'],
      activeSegment: 'empresarial',

      toggleMode: () => {
        const newMode = get().mode === 'light' ? 'dark' : 'light';
        set({ mode: newMode });
        if (newMode === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      },

      setMode: (mode) => {
        set({ mode });
        if (mode === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      },

      setAccentColors: (primary, secondary) => {
        set({ accentPrimary: primary, accentSecondary: secondary });
        applyThemeColors(primary, secondary);
      },

      setSegments: (segments) => set({ segments }),

      setActiveSegment: (segment) => set({ activeSegment: segment }),
    }),
    {
      name: 'fluxio-theme',
    }
  )
);

// Apply theme on app load
const initialState = useThemeStore.getState();
if (initialState.mode === 'dark') {
  document.documentElement.classList.add('dark');
}
applyThemeColors(initialState.accentPrimary, initialState.accentSecondary);

interface UIState {
  sidebarCollapsed: boolean;
  commandPaletteOpen: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()((set) => ({
  sidebarCollapsed: false,
  commandPaletteOpen: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
}));

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  read: boolean;
  createdAt: string;
  actionUrl?: string;
}

interface NotificationState {
  notifications: NotificationItem[];
  unreadCount: number;
  addNotification: (notification: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
}

export const useNotificationStore = create<NotificationState>()((set) => ({
  notifications: [],
  unreadCount: 0,
  addNotification: (notification) =>
    set((state) => {
      const newNotification: NotificationItem = {
        ...notification,
        id: crypto.randomUUID(),
        read: false,
        createdAt: new Date().toISOString(),
      };
      const notifications = [newNotification, ...state.notifications];
      return { notifications, unreadCount: state.unreadCount + 1 };
    }),
  markAsRead: (id) =>
    set((state) => {
      const notifications = state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      );
      return { notifications, unreadCount: notifications.filter((n) => !n.read).length };
    }),
  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    })),
  clearNotifications: () => set({ notifications: [], unreadCount: 0 }),
}));
