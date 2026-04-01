import { useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell, Search, Sun, Moon, ChevronRight,
  User, Settings, CreditCard, Keyboard, LogOut,
} from 'lucide-react';
import { useThemeStore, useUIStore, useNotificationStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { getInitials, generateAvatarColor } from '@/lib/utils';
import { useState, useRef, useEffect } from 'react';

const routeLabels: Record<string, string> = {
  dashboard: 'Dashboard',
  crm: 'Vendas & CRM',
  financial: 'Financeiro',
  inventory: 'Estoque',
  calendar: 'Agenda',
  clients: 'Clientes',
  team: 'Equipe',
  proposals: 'Propostas',
  goals: 'Metas & OKRs',
  analytics: 'Analytics',
  wiki: 'Wiki',
  settings: 'Configurações',
  onboarding: 'Onboarding',
};

export function Topbar() {
  const location = useLocation();
  const { mode, toggleMode, accentPrimary } = useThemeStore();
  const { setCommandPaletteOpen } = useUIStore();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotificationStore();
  const { user, signOut } = useAuth();
  const { profile } = useProfile(user?.id);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Usuário';
  const trialDaysLeft = profile?.trial_ends_at
    ? Math.max(0, Math.ceil((new Date(profile.trial_ends_at).getTime() - Date.now()) / 86400000))
    : null;

  // Build breadcrumbs
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const breadcrumbs = pathSegments.map((segment, index) => ({
    label: routeLabels[segment] || segment,
    path: '/' + pathSegments.slice(0, index + 1).join('/'),
    isLast: index === pathSegments.length - 1,
  }));

  // Close dropdowns on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifications(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="h-16 border-b border-[rgb(var(--border))] bg-[rgb(var(--background))]/95 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-40">
      {/* Left: Breadcrumb */}
      <div className="flex items-center gap-1 text-sm">
        {breadcrumbs.map((crumb, i) => (
          <div key={crumb.path} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="w-3.5 h-3.5 text-[rgb(var(--muted-foreground))]" />}
            {crumb.isLast ? (
              <span className="font-semibold text-[rgb(var(--foreground))]">{crumb.label}</span>
            ) : (
              <Link
                to={crumb.path}
                className="text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))] transition-colors"
              >
                {crumb.label}
              </Link>
            )}
          </div>
        ))}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {/* Trial Banner */}
        {trialDaysLeft !== null && trialDaysLeft > 0 && trialDaysLeft <= 14 && (
          <div className="trial-banner px-3 py-1 rounded-full text-white text-xs font-semibold mr-2">
            ⏰ {trialDaysLeft} dias restantes no trial
          </div>
        )}

        {/* Search */}
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))] text-sm hover:bg-[rgb(var(--accent))] transition-colors"
        >
          <Search className="w-4 h-4" />
          <span className="hidden md:inline">Buscar...</span>
          <kbd className="hidden md:inline text-xs bg-[rgb(var(--background))] px-1.5 py-0.5 rounded border border-[rgb(var(--border))]">
            ⌘K
          </kbd>
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleMode}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))] hover:bg-[rgb(var(--muted))] transition-all"
        >
          <AnimatePresence mode="wait">
            {mode === 'dark' ? (
              <motion.div key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                <Sun className="w-5 h-5" />
              </motion.div>
            ) : (
              <motion.div key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
                <Moon className="w-5 h-5" />
              </motion.div>
            )}
          </AnimatePresence>
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))] hover:bg-[rgb(var(--muted))] transition-all relative"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[9px] font-bold text-white flex items-center justify-center"
                style={{ background: accentPrimary }}
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </motion.span>
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                className="absolute right-0 top-12 w-80 bg-[rgb(var(--card))] border border-[rgb(var(--border))] rounded-2xl shadow-2xl overflow-hidden z-50"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-[rgb(var(--border))]">
                  <h3 className="font-semibold text-sm">Notificações</h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs hover:underline"
                      style={{ color: accentPrimary }}
                    >
                      Marcar todas como lidas
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto scrollbar-thin">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-sm text-[rgb(var(--muted-foreground))]">
                      Nenhuma notificação
                    </div>
                  ) : (
                    notifications.slice(0, 10).map((notif) => (
                      <button
                        key={notif.id}
                        onClick={() => markAsRead(notif.id)}
                        className={`w-full px-4 py-3 text-left hover:bg-[rgb(var(--muted))] transition-colors flex items-start gap-3 ${
                          !notif.read ? 'bg-[rgb(var(--accent))]' : ''
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{notif.title}</p>
                          <p className="text-xs text-[rgb(var(--muted-foreground))] truncate">{notif.message}</p>
                        </div>
                        {!notif.read && (
                          <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: accentPrimary }} />
                        )}
                      </button>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Menu */}
        <div className="relative" ref={userRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-[rgb(var(--muted))] transition-colors"
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
              style={{ backgroundColor: generateAvatarColor(displayName) }}
            >
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="w-8 h-8 rounded-lg object-cover" />
              ) : (
                getInitials(displayName)
              )}
            </div>
          </button>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                className="absolute right-0 top-12 w-56 bg-[rgb(var(--card))] border border-[rgb(var(--border))] rounded-2xl shadow-2xl overflow-hidden z-50"
              >
                <div className="px-4 py-3 border-b border-[rgb(var(--border))]">
                  <p className="text-sm font-semibold">{displayName}</p>
                  <p className="text-xs text-[rgb(var(--muted-foreground))]">{user?.email}</p>
                </div>
                <div className="py-1">
                  {[
                    { label: 'Perfil', icon: User, path: '/settings/profile' },
                    { label: 'Configurações', icon: Settings, path: '/settings' },
                    { label: 'Planos', icon: CreditCard, path: '/settings/billing' },
                    { label: 'Atalhos', icon: Keyboard, path: '/settings/shortcuts' },
                  ].map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-[rgb(var(--foreground))] hover:bg-[rgb(var(--muted))] transition-colors"
                    >
                      <item.icon className="w-4 h-4 text-[rgb(var(--muted-foreground))]" />
                      {item.label}
                    </Link>
                  ))}
                </div>
                <div className="border-t border-[rgb(var(--border))] py-1">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      signOut();
                    }}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-[rgb(var(--muted))] transition-colors w-full"
                  >
                    <LogOut className="w-4 h-4" />
                    Sair
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
