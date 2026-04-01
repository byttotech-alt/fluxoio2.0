import { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, CalendarDays, DollarSign, Package,
  Target, BarChart3, Settings, Kanban, FileText, UserCheck,
  BookOpen, Search,
} from 'lucide-react';
import { useUIStore, useThemeStore } from '@/store';

const commands = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', group: 'Navegação' },
  { id: 'crm', label: 'Vendas & CRM', icon: Kanban, path: '/crm', group: 'Navegação' },
  { id: 'financial', label: 'Financeiro', icon: DollarSign, path: '/financial', group: 'Navegação' },
  { id: 'inventory', label: 'Estoque', icon: Package, path: '/inventory', group: 'Navegação' },
  { id: 'calendar', label: 'Agenda', icon: CalendarDays, path: '/calendar', group: 'Navegação' },
  { id: 'clients', label: 'Clientes', icon: Users, path: '/clients', group: 'Navegação' },
  { id: 'team', label: 'Equipe', icon: UserCheck, path: '/team', group: 'Navegação' },
  { id: 'proposals', label: 'Propostas', icon: FileText, path: '/proposals', group: 'Navegação' },
  { id: 'goals', label: 'Metas & OKRs', icon: Target, path: '/goals', group: 'Navegação' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/analytics', group: 'Navegação' },
  { id: 'wiki', label: 'Wiki', icon: BookOpen, path: '/wiki', group: 'Navegação' },
  { id: 'settings', label: 'Configurações', icon: Settings, path: '/settings', group: 'Navegação' },
];

export function CommandPalette() {
  const navigate = useNavigate();
  const { commandPaletteOpen, setCommandPaletteOpen } = useUIStore();
  const { accentPrimary } = useThemeStore();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
      }
    },
    [commandPaletteOpen, setCommandPaletteOpen]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handleSelect = (path: string) => {
    navigate(path);
    setCommandPaletteOpen(false);
  };

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCommandPaletteOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -20 }}
            transition={{ duration: 0.15 }}
            className="fixed top-[20%] left-1/2 -translate-x-1/2 w-full max-w-lg z-[101]"
          >
            <div className="bg-[rgb(var(--card))] border border-[rgb(var(--border))] rounded-2xl shadow-2xl overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-[rgb(var(--border))]">
                <Search className="w-5 h-5 text-[rgb(var(--muted-foreground))]" />
                <input
                  autoFocus
                  placeholder="Buscar módulos, ações..."
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-[rgb(var(--muted-foreground))]"
                />
                <kbd className="text-xs text-[rgb(var(--muted-foreground))] bg-[rgb(var(--muted))] px-1.5 py-0.5 rounded border border-[rgb(var(--border))]">
                  ESC
                </kbd>
              </div>
              <div className="max-h-72 overflow-y-auto py-2 scrollbar-thin">
                <div className="px-3 py-1">
                  <p className="text-xs text-[rgb(var(--muted-foreground))] font-semibold uppercase tracking-wider px-2 mb-1">
                    Navegação
                  </p>
                </div>
                {commands.map((cmd) => (
                  <button
                    key={cmd.id}
                    onClick={() => handleSelect(cmd.path)}
                    className="flex items-center gap-3 px-5 py-2.5 w-full text-left hover:bg-[rgb(var(--muted))] transition-colors text-sm"
                  >
                    <cmd.icon className="w-4 h-4" style={{ color: accentPrimary }} />
                    <span>{cmd.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
