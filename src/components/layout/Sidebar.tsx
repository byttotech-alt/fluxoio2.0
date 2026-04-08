import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, CalendarDays, DollarSign, Package,
  Target, BarChart3, Settings, ChevronLeft, ChevronRight,
  Kanban, FileText, UserCheck, BookOpen, LogOut,
  Building2, Sparkles,
  CakeSlice, Stethoscope, Scissors, HardHat, Store, GraduationCap, Briefcase, Globe, Circle,
  UtensilsCrossed, ClipboardList, ChefHat, Truck,
  ShieldCheck, FileHeart, CalendarHeart,
  BadgeDollarSign, Star, Boxes, ScanLine, Tag, Handshake,
  UserRound, UsersRound, FileBadge, LayoutGrid, KeyRound, Palette, Webhook
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore, useThemeStore, useNotificationStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { getInitials, generateAvatarColor } from '@/lib/utils';

const mainMenuItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/crm', label: 'Vendas & CRM', icon: Kanban },
  { path: '/financial', label: 'Financeiro', icon: DollarSign },
  { path: '/inventory', label: 'Estoque', icon: Package },
  { path: '/calendar', label: 'Agenda', icon: CalendarDays },
  { path: '/clients', label: 'Clientes', icon: Users },
  { path: '/team', label: 'Equipe', icon: UserCheck },
  { path: '/proposals', label: 'Propostas', icon: FileText },
  { path: '/goals', label: 'Metas & OKRs', icon: Target },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/wiki', label: 'Wiki', icon: BookOpen },
];

const bottomMenuItems = [
  { path: '/settings', label: 'Configurações', icon: Settings },
];

const SEGMENT_NAVIGATION: Record<string, { name: string, emoji: string, icon: any, routes: { path: string, label: string, icon: any }[] }> = {
  confeitaria: { name: 'Confeitaria', emoji: '🍰', icon: CakeSlice, routes: [
    { path: '/segments/confeitaria/cardapio', label: 'Cardápio', icon: UtensilsCrossed },
    { path: '/segments/confeitaria/encomendas', label: 'Encomendas', icon: ClipboardList },
    { path: '/segments/confeitaria/producao', label: 'Produção', icon: ChefHat },
    { path: '/segments/confeitaria/delivery', label: 'Delivery', icon: Truck }
  ]},
  clinica: { name: 'Clínica & Saúde', emoji: '🏥', icon: Stethoscope, routes: [
    { path: '/segments/clinica/especialidades', label: 'Especialidades', icon: Stethoscope },
    { path: '/segments/clinica/convenios', label: 'Convênios', icon: ShieldCheck },
    { path: '/segments/clinica/prontuario', label: 'Prontuário', icon: FileHeart },
    { path: '/segments/clinica/agendamento', label: 'Agendamento', icon: CalendarHeart }
  ]},
  beleza: { name: 'Beleza & Estética', emoji: '💄', icon: Scissors, routes: [
    { path: '/segments/beleza/servicos', label: 'Serviços', icon: Sparkles },
    { path: '/segments/beleza/profissionais', label: 'Profissionais', icon: UserCheck },
    { path: '/segments/beleza/comissoes', label: 'Comissões', icon: BadgeDollarSign },
    { path: '/segments/beleza/fidelidade', label: 'Fidelidade', icon: Star }
  ]},
  construcao: { name: 'Construção', emoji: '🏗️', icon: HardHat, routes: [
    { path: '/segments/construcao/obras', label: 'Obras', icon: HardHat },
    { path: '/segments/construcao/equipes', label: 'Equipes', icon: Users },
    { path: '/segments/construcao/orcamentos', label: 'Orçamentos', icon: FileText },
    { path: '/segments/construcao/materiais', label: 'Materiais', icon: Boxes }
  ]},
  varejo: { name: 'Varejo', emoji: '🛒', icon: Store, routes: [
    { path: '/segments/varejo/produtos', label: 'Produtos', icon: Package },
    { path: '/segments/varejo/pdv', label: 'PDV', icon: ScanLine },
    { path: '/segments/varejo/promocoes', label: 'Promoções', icon: Tag },
    { path: '/segments/varejo/fornecedores', label: 'Fornecedores', icon: Handshake }
  ]},
  educacao: { name: 'Educação', emoji: '🎓', icon: GraduationCap, routes: [
    { path: '/segments/educacao/turmas', label: 'Turmas', icon: GraduationCap },
    { path: '/segments/educacao/alunos', label: 'Alunos', icon: UserRound },
    { path: '/segments/educacao/grade', label: 'Grade Horária', icon: CalendarDays },
    { path: '/segments/educacao/material', label: 'Material Didático', icon: BookOpen }
  ]},
  empresarial: { name: 'Empresarial', emoji: '💼', icon: Briefcase, routes: [
    { path: '/segments/empresarial/departamentos', label: 'Departamentos', icon: Building2 },
    { path: '/segments/empresarial/colaboradores', label: 'Colaboradores', icon: UsersRound },
    { path: '/segments/empresarial/contratos', label: 'Contratos', icon: FileBadge },
    { path: '/segments/empresarial/relatorios', label: 'Relatórios', icon: BarChart3 }
  ]},
  multissegmento: { name: 'Multissegmento', emoji: '🌐', icon: Globe, routes: [
    { path: '/segments/multissegmento/workspaces', label: 'Workspaces', icon: LayoutGrid },
    { path: '/segments/multissegmento/permissoes', label: 'Permissões', icon: KeyRound },
    { path: '/segments/multissegmento/branding', label: 'Branding', icon: Palette },
    { path: '/segments/multissegmento/api', label: 'API / Webhook', icon: Webhook }
  ]}
};

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const { accentPrimary, accentSecondary } = useThemeStore();
  const { unreadCount } = useNotificationStore();
  const { user, signOut } = useAuth();
  const { profile } = useProfile(user?.id);
  const location = useLocation();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Usuário';
  const companyName = profile?.company_name || 'Minha Empresa';
  const planLabel = profile?.plan || 'Free';

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 72 : 260 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="fixed left-0 top-0 h-screen sidebar-gradient flex flex-col z-50 border-r border-white/5"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-[16px] py-[20px] border-b border-white/5">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-white shadow-lg border border-white/20 overflow-hidden"
        >
          <img 
            src={profile?.logo_url || "https://cdn.discordapp.com/attachments/1391604221576609865/1489085642154446898/Logo_abstrato_com_brilho_e_gradientes.png?ex=69cf2292&is=69cdd112&hm=647798dd9deb74834d9c124b5bfcaf8c5f45057b4b93d631c2398a8a59d647c1"} 
            alt="Fluxoio" 
            className="w-full h-full object-contain"
          />
        </div>
        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <h1
                className="text-lg font-bold bg-clip-text text-transparent"
                style={{ backgroundImage: `linear-gradient(135deg, ${accentPrimary}, ${accentSecondary})` }}
              >
                Fluxoio
              </h1>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Company Selector */}
      <AnimatePresence>
        {!sidebarCollapsed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 py-3 border-b border-white/5"
          >
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-slate-400" />
              <div className="flex flex-col min-w-0">
                <span className="text-xs text-slate-300 font-medium truncate">{companyName}</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={`text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded ${
                    planLabel.toLowerCase() === 'pro' 
                      ? 'bg-amber-500/20 text-amber-500 border border-amber-500/20' 
                      : planLabel.toLowerCase() === 'enterprise'
                        ? 'accent-gradient text-white shadow-lg shadow-purple-500/20'
                        : 'bg-slate-500/10 text-slate-500 border border-slate-500/20'
                  }`}>
                    {planLabel}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Menu */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin py-3 px-2">
        <div className="space-y-0.5 flex flex-col gap-[2px]">
          {mainMenuItems.map((item) => {
            const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onMouseEnter={() => setHoveredItem(item.path)}
                onMouseLeave={() => setHoveredItem(null)}
                className={cn(
                  'flex items-center gap-[10px] px-[12px] py-[10px] rounded-[8px] text-[14px] transition-all duration-200 relative group',
                  isActive
                    ? 'text-white'
                    : 'text-slate-400 hover:text-slate-200'
                )}
              >
                {isActive && (
                  <>
                    <motion.div
                      layoutId="sidebar-active"
                      className="absolute inset-0 rounded-[8px]"
                      style={{
                        background: `linear-gradient(135deg, ${accentPrimary}20, ${accentSecondary}10)`,
                        border: `1px solid ${accentPrimary}30`,
                      }}
                      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                    />
                    <div 
                      className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-[2px] rounded-r-full"
                      style={{ backgroundColor: accentPrimary }}
                    />
                  </>
                )}
                <Icon
                  size={18}
                  className="flex-shrink-0 relative z-10"
                  style={isActive ? { color: accentPrimary } : undefined}
                />
                <AnimatePresence>
                  {!sidebarCollapsed && (
                    <motion.span
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{ duration: 0.15 }}
                      className="relative z-10 font-medium truncate"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {/* Tooltip when collapsed */}
                {sidebarCollapsed && hoveredItem === item.path && (
                  <motion.div
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="absolute left-full ml-2 px-3 py-1.5 bg-slate-800 text-white text-xs rounded-lg whitespace-nowrap shadow-xl z-50 border border-white/10"
                  >
                    {item.label}
                  </motion.div>
                )}
                {/* Notification badge for CRM */}
                {item.path === '/crm' && unreadCount > 0 && (
                  <span
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full text-[10px] font-bold text-white flex items-center justify-center animate-pulse-soft"
                    style={{ background: accentPrimary }}
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Dynamic Segment Modules */}
        {profile?.segments && profile.segments.length > 0 && (
          <div className="mt-[24px] pt-4 border-t border-white/5 space-y-4">
            {profile.segments.map(segId => {
              const segmentData = SEGMENT_NAVIGATION[segId];
              if (!segmentData) return null;
              
              const SegIcon = segmentData.icon;

              return (
                <div key={segId} className="space-y-1 mt-[24px]">
                  {!sidebarCollapsed && (
                    <div className="px-3 mb-[4px] flex items-center gap-1.5 text-slate-500 opacity-50">
                      <span className="text-sm">{segmentData.emoji}</span>
                      <span className="text-[10px] font-bold uppercase tracking-[1.5px]">{segmentData.name}</span>
                    </div>
                  )}
                  <div className="flex flex-col gap-[2px]">
                    {segmentData.routes.map(route => {
                      const isActive = location.pathname === route.path || location.pathname.startsWith(route.path + '/');
                      const RouteIcon = route.icon;
                      return (
                        <NavLink
                          key={route.path}
                          to={route.path}
                          onMouseEnter={() => setHoveredItem(route.path)}
                          onMouseLeave={() => setHoveredItem(null)}
                          className={cn(
                            'flex items-center gap-[10px] px-[12px] py-[10px] rounded-[8px] text-[14px] transition-all duration-200 relative group',
                            isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                          )}
                        >
                          {isActive && (
                            <>
                              <motion.div
                                layoutId="sidebar-active"
                                className="absolute inset-0 rounded-[8px]"
                                style={{
                                  background: `linear-gradient(135deg, ${accentPrimary}20, ${accentSecondary}10)`,
                                  border: `1px solid ${accentPrimary}30`,
                                }}
                                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                              />
                              <div 
                                className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-[2px] rounded-r-full"
                                style={{ backgroundColor: accentPrimary }}
                              />
                            </>
                          )}
                          <RouteIcon
                            size={18}
                            className={cn("flex-shrink-0 relative z-10 transition-all", isActive ? "text-current" : "text-slate-400 group-hover:text-slate-200")}
                            style={isActive ? { color: accentPrimary } : undefined}
                          />
                          <AnimatePresence>
                            {!sidebarCollapsed && (
                              <motion.span
                                initial={{ opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -8 }}
                                transition={{ duration: 0.15 }}
                                className="relative z-10 font-medium truncate text-[13px]"
                              >
                                {route.label}
                              </motion.span>
                            )}
                          </AnimatePresence>
                          {/* Tooltip when collapsed */}
                          {sidebarCollapsed && hoveredItem === route.path && (
                            <motion.div
                              initial={{ opacity: 0, x: -5 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="absolute left-full ml-2 px-3 py-1.5 bg-slate-800 text-white text-xs rounded-lg whitespace-nowrap shadow-xl z-50 border border-white/10"
                            >
                              {route.label} <span className="text-slate-400 block text-[10px] mt-0.5">{segmentData.name}</span>
                            </motion.div>
                          )}
                        </NavLink>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </nav>

      {/* Plan indicator */}
      <AnimatePresence>
        {!sidebarCollapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-4 py-3 border-t border-white/5"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-400">Plano</span>
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: `${accentPrimary}20`,
                  color: accentPrimary,
                }}
              >
                {planLabel}
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '35%' }}
                transition={{ duration: 1, delay: 0.5 }}
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${accentPrimary}, ${accentSecondary})` }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Menu */}
      <div className="px-2 pb-1 border-t border-white/5 pt-2 flex flex-col gap-[2px]">
        {bottomMenuItems.map((item) => {
          const isActive = location.pathname.startsWith(item.path);
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-[10px] px-[12px] py-[10px] rounded-[8px] text-[14px] transition-all duration-200 relative group',
                isActive ? 'text-white bg-[rgb(var(--card))]/5' : 'text-slate-400 hover:text-slate-200 hover:bg-[rgb(var(--card))]/5'
              )}
            >
              {isActive && (
                <div 
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-[2px] rounded-r-full"
                  style={{ backgroundColor: accentPrimary }}
                />
              )}
              <Icon size={18} className="flex-shrink-0 relative z-10" />
              <AnimatePresence>
                {!sidebarCollapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="font-medium"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </NavLink>
          );
        })}
      </div>

      {/* User Profile */}
      <div className="px-[16px] py-[16px] border-t border-white/5">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
            style={{ backgroundColor: generateAvatarColor(displayName) }}
          >
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="w-9 h-9 rounded-xl object-cover" />
            ) : (
              getInitials(displayName)
            )}
          </div>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 min-w-0"
              >
                <p className="text-sm font-medium text-slate-200 truncate">{displayName}</p>
                <p className="text-xs text-slate-400 truncate">{user?.email}</p>
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => signOut()}
                className="text-slate-400 hover:text-red-400 transition-colors"
                title="Sair"
              >
                <LogOut className="w-4 h-4" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-20 w-6 h-6 bg-sidebar border border-white/10 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors shadow-lg"
      >
        {sidebarCollapsed ? (
          <ChevronRight className="w-3 h-3" />
        ) : (
          <ChevronLeft className="w-3 h-3" />
        )}
      </button>
    </motion.aside>
  );
}
