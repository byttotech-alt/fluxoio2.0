import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, CheckSquare, X, Mail, Shield, User, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useTeam } from '@/hooks/useTeam';
import { useThemeStore } from '@/store';
import { getPlanLimits } from '@/lib/planUtils';
import { getInitials, generateAvatarColor } from '@/lib/utils';

const statusColors: Record<string, string> = { online: '#10B981', offline: '#94A3B8', away: '#F59E0B' };
const priorityColors: Record<string, string> = { high: '#EF4444', medium: '#F59E0B', low: '#10B981' };

const taskBoard = {
  todo: [
    { id: 't1', title: 'Preparar relatório mensal', assignee: 'Ana Paula', priority: 'high', due: '2026-04-01' },
    { id: 't2', title: 'Atualizar catálogo de produtos', assignee: 'Lucas', priority: 'medium', due: '2026-04-03' },
  ],
  inProgress: [
    { id: 't3', title: 'Campanha marketing Q2', assignee: 'Pedro', priority: 'high', due: '2026-04-05' },
    { id: 't4', title: 'Integração WhatsApp API', assignee: 'Camila', priority: 'low', due: '2026-04-10' },
  ],
  done: [
    { id: 't5', title: 'Onboarding novo cliente', assignee: 'Ana Paula', priority: 'medium', due: '2026-03-28' },
    { id: 't6', title: 'Revisão contratos', assignee: 'Pedro', priority: 'high', due: '2026-03-25' },
  ],
};

export default function TeamPage() {
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const { members, isLoading, inviteMember } = useTeam(profile?.id, profile?.plan);
  const { accentPrimary } = useThemeStore();
  
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Operacional');

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inviteEmail) {
      inviteMember.mutate({ email: inviteEmail, role: inviteRole }, {
        onSuccess: () => {
          setShowInviteModal(false);
          setInviteEmail('');
        }
      });
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Equipe</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">
            {members.length} membros • {members.filter((m: any) => m.status === 'online').length} online
            {profile?.plan === 'free' && (
              <span className="ml-2 opacity-60">
                (Limite: {getPlanLimits('free').maxUsers})
              </span>
            )}
          </p>
        </div>
        <button 
          onClick={() => setShowInviteModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" /> Convidar Membro
        </button>
      </div>

      {/* Members Grid */}
      {isLoading ? (
        <div className="py-20 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-[var(--accent-primary)]" />
            <p className="text-sm text-[rgb(var(--muted-foreground))]">Carregando membros da equipe...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {members.map((member: any) => (
            <motion.div key={member.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="glass-card p-4 text-center">
                <div className="relative inline-block mb-3">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-lg mx-auto"
                    style={{ backgroundColor: generateAvatarColor(member.invited_email || member.name || 'User') }}>
                    {getInitials(member.name || member.invited_email || 'U')}
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-[rgb(var(--card))]"
                    style={{ backgroundColor: statusColors[member.status] || '#94A3B8' }} />
                </div>
                <h3 className="font-semibold text-sm truncate">{member.name || member.invited_email}</h3>
                <p className="text-xs text-[rgb(var(--muted-foreground))] mb-2">{member.role}</p>
                <div className="mt-3 pt-3 border-t border-[rgb(var(--border))]/50 flex items-center justify-center gap-4 text-xs">
                <span><strong>{member.completed || 0}</strong>/{member.tasks || 0} tarefas</span>
                </div>
            </motion.div>
            ))}
            {members.length === 0 && !isLoading && (
            <div className="col-span-full py-12 text-center glass-card">
                <p className="text-sm text-slate-400">Nenhum membro na equipe ainda.</p>
            </div>
            )}
        </div>
      )}

      {/* Task Board */}
      <h2 className="text-lg font-bold flex items-center gap-2 mt-8">
        <CheckSquare className="w-5 h-5" style={{ color: accentPrimary }} />
        Tarefas da Equipe
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {([['A Fazer', 'todo'], ['Em Progresso', 'inProgress'], ['Concluído', 'done']] as const).map(([label, key]) => (
          <div key={key}>
            <div className="flex items-center gap-2 mb-3 px-1">
              <div className={`w-2.5 h-2.5 rounded-full ${key === 'todo' ? 'bg-blue-500' : key === 'inProgress' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
              <h3 className="font-semibold text-sm">{label}</h3>
              <span className="text-xs px-1.5 py-0.5 rounded-full bg-[rgb(var(--muted))]">{(taskBoard as any)[key].length}</span>
            </div>
            <div className="space-y-2">
              {(taskBoard as any)[key].map((task: any) => (
                <div key={task.id} className="glass-card p-3">
                  <div className="flex items-start justify-between mb-2">
                    <p className="text-sm font-medium flex-1">{task.title}</p>
                    <div className="w-2 h-2 rounded-full mt-1.5 ml-2" style={{ backgroundColor: priorityColors[task.priority] }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-full text-[8px] font-bold flex items-center justify-center text-white"
                        style={{ backgroundColor: generateAvatarColor(task.assignee) }}>
                        {task.assignee[0]}
                      </div>
                      <span className="text-[10px] text-[rgb(var(--muted-foreground))]">{task.assignee}</span>
                    </div>
                    <span className="text-[10px] text-[rgb(var(--muted-foreground))]">{new Date(task.due).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Invite Member Modal */}
      <AnimatePresence>
        {showInviteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowInviteModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-sm glass-card p-8 shadow-2xl border-white/20">
              
              <button onClick={() => setShowInviteModal(false)} className="absolute top-5 right-5 p-2 hover:bg-white/10 rounded-full transition-colors">
                <X className="w-4 h-4" />
              </button>

              <div className="mb-6 text-center">
                <div className="w-16 h-16 bg-[var(--accent-primary)]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                   <Mail className="w-8 h-8 text-[var(--accent-primary)]" />
                </div>
                <h3 className="text-xl font-bold">Convidar Membro</h3>
                <p className="text-[rgb(var(--muted-foreground))] text-sm">Convide um novo colaborador para sua equipe.</p>
              </div>

              <form onSubmit={handleInviteSubmit} className="space-y-4">
                 <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[rgb(var(--muted-foreground))] pl-1">E-mail do Colaborador</label>
                    <div className="relative group">
                       <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))] group-focus-within:text-[var(--accent-primary)]" />
                       <input required type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)}
                         placeholder="exemplo@email.com" className="w-full pl-12 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                    </div>
                 </div>

                 <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[rgb(var(--muted-foreground))] pl-1">Cargo / Função</label>
                    <div className="relative group">
                       <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))] group-focus-within:text-[var(--accent-primary)]" />
                       <select value={inviteRole} onChange={e => setInviteRole(e.target.value)}
                         className="w-full pl-12 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] appearance-none cursor-pointer">
                          <option className="bg-[rgb(var(--card))]">Operacional</option>
                          <option className="bg-[rgb(var(--card))]">Gerente</option>
                          <option className="bg-[rgb(var(--card))]">Administrador</option>
                       </select>
                    </div>
                 </div>

                 <div className="pt-2">
                    <button type="submit" disabled={inviteMember.isPending} className="w-full py-4 rounded-xl text-white font-bold accent-gradient hover:opacity-90 transition-all shadow-lg flex items-center justify-center gap-2">
                      {inviteMember.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <User className="w-4 h-4" />}
                      {inviteMember.isPending ? 'Enviando Convite...' : 'Enviar Convite Estratégico'}
                    </button>
                 </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
