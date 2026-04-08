import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Grid3X3, List, CalendarDays, MessageCircle, X, ShieldAlert, User, Mail, Phone as PhoneIcon, Trash2, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useContacts } from '@/hooks/useContacts';
import { useThemeStore } from '@/store';
import { getPlanLimits } from '@/lib/planUtils';
import { getInitials, generateAvatarColor, formatCurrency } from '@/lib/utils';

export default function ClientsPage() {
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const { contacts, isLoading, addContact, deleteContact } = useContacts(profile?.id, profile?.plan);
  const { accentPrimary } = useThemeStore();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string; name: string }>({ 
    isOpen: false, id: '', name: '' 
  });
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });

  const filtered = contacts.filter((c: any) => 
    (c.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10B981';
    if (score >= 50) return '#F59E0B';
    return '#EF4444';
  };

  const limits = getPlanLimits(profile?.plan);
  const isLimitReached = contacts.length >= limits.maxContacts;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLimitReached) return;
    
    addContact.mutate(formData, {
      onSuccess: () => {
        setIsAddModalOpen(false);
        setFormData({ name: '', email: '', phone: '' });
      }
    });
  };

  const confirmDelete = () => {
    if (deleteConfirm.id) {
      deleteContact.mutate(deleteConfirm.id, {
        onSuccess: () => {
          setDeleteConfirm({ isOpen: false, id: '', name: '' });
        }
      });
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Clientes</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">
            {contacts.length} clientes cadastrados 
            {profile?.plan === 'free' && (
              <span className="ml-2 opacity-60">
                (Limite: {limits.maxContacts})
              </span>
            )}
          </p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" /> Novo Cliente
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
          <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar clientes..." className="pl-9 pr-4 py-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm w-64 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
        </div>
        <div className="flex gap-1">
          <button onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-[rgb(var(--muted))]' : 'hover:bg-[rgb(var(--muted))]'}`}>
            <Grid3X3 className="w-4 h-4" />
          </button>
          <button onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-[rgb(var(--muted))]' : 'hover:bg-[rgb(var(--muted))]'}`}>
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-4 border-[rgb(var(--border))] border-t-[var(--accent-primary)] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Carregando seus clientes...</p>
        </div>
      )}

      {/* Grid View */}
      {viewMode === 'grid' && !isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((client: any) => {
            const score = client.score || 50;
            return (
              <motion.div key={client.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="glass-card p-5 hover:shadow-lg transition-all cursor-pointer group relative">
                <button 
                  onClick={(e) => { e.stopPropagation(); setDeleteConfirm({ isOpen: true, id: client.id, name: client.name }); }}
                  className="absolute top-3 right-3 p-2 text-rose-500 bg-rose-500/5 hover:bg-rose-500/20 rounded-lg transition-all border border-rose-500/10"
                  title="Remover Cliente"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="flex items-start justify-between mb-4 pr-8">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold"
                      style={{ backgroundColor: generateAvatarColor(client.name) }}>
                      {getInitials(client.name)}
                    </div>
                    <div>
                      <h3 className="font-semibold truncate max-w-[150px]">{client.name}</h3>
                      <p className="text-xs text-[rgb(var(--muted-foreground))] truncate max-w-[150px]">{client.email || 'Sem e-mail'}</p>
                    </div>
                  </div>
                  {/* Score */}
                  <div className="relative w-10 h-10 shrink-0">
                    <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
                      <path d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none" stroke="rgb(var(--muted))" strokeWidth="3" />
                      <path d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none" stroke={getScoreColor(score)} strokeWidth="3"
                        strokeDasharray={`${score}, 100`} strokeLinecap="round" />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold">{score}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-4 text-center">
                  <div><p className="text-sm font-bold">{client.visit_count || 0}</p><p className="text-[10px] text-[rgb(var(--muted-foreground))]">Visitas</p></div>
                  <div><p className="text-sm font-bold">{formatCurrency(client.total_spent || 0)}</p><p className="text-[10px] text-[rgb(var(--muted-foreground))]">Total Gasto</p></div>
                  <div><p className="text-sm font-bold">{client.last_visit ? new Date(client.last_visit).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : '-'}</p><p className="text-[10px] text-[rgb(var(--muted-foreground))]">Última</p></div>
                </div>

                <div className="flex gap-2 pt-3 border-t border-[rgb(var(--border))]/50">
                  <button className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-medium hover:bg-[rgb(var(--muted))] transition-colors">
                    <CalendarDays className="w-3 h-3" /> Agendar
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-medium text-emerald-500 hover:bg-emerald-500/10 transition-colors">
                    <MessageCircle className="w-3 h-3" /> WhatsApp
                  </button>
                </div>
              </motion.div>
            );
          })}
          {filtered.length === 0 && (
            <div className="col-span-full py-20 text-center glass-card">
              <p className="text-sm text-slate-400">Nenhum cliente encontrado.</p>
            </div>
          )}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && !isLoading && (
        <div className="glass-card p-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[rgb(var(--border))]">
                <th className="text-left py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Cliente</th>
                <th className="text-left py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Contato</th>
                <th className="text-center py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Visitas</th>
                <th className="text-right py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Total Gasto</th>
                <th className="text-center py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c: any) => (
                <tr key={c.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 cursor-pointer transition-colors group">
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                        style={{ backgroundColor: generateAvatarColor(c.name) }}>{getInitials(c.name)}</div>
                      <span className="font-medium">{c.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-[rgb(var(--muted-foreground))]">{c.phone || c.email || '-'}</td>
                  <td className="py-3 px-2 text-center">{c.visit_count || 0}</td>
                  <td className="py-3 px-2 text-right font-semibold">{formatCurrency(c.total_spent || 0)}</td>
                  <td className="py-3 px-2 text-center">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setDeleteConfirm({ isOpen: true, id: c.id, name: c.name }); }}
                      className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all"
                      title="Excluir"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Client Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsAddModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg glass-card p-8 shadow-2xl border-white/20"
            >
              <button onClick={() => setIsAddModalOpen(false)} className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors"><X className="w-5 h-5" /></button>
              <div className="mb-8">
                <h2 className="text-2xl font-bold mb-2">Novo Cliente</h2>
                <p className="text-[rgb(var(--muted-foreground))]">Adicione as informações básicas do seu novo cliente.</p>
              </div>
              {isLimitReached && (
                <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-amber-500">Limite Atingido</p>
                    <p className="text-xs text-amber-500/80">Você atingiu o limite de {limits.maxContacts} clientes do seu plano. Faça upgrade para continuar.</p>
                  </div>
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2"><User className="w-4 h-4 opacity-50" /> Nome Completo</label>
                  <input required value={formData.name} onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))} placeholder="Ex: Maria Santos" className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2"><Mail className="w-4 h-4 opacity-50" /> E-mail</label>
                  <input type="email" value={formData.email} onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))} placeholder="maria@exemplo.com" className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2"><PhoneIcon className="w-4 h-4 opacity-50" /> Telefone</label>
                  <input value={formData.phone} onChange={e => setFormData(prev => ({ ...prev, phone: e.target.value }))} placeholder="(11) 99999-9999" className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all" />
                </div>
                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setIsAddModalOpen(false)} className="flex-1 py-3 rounded-xl border border-white/10 font-semibold hover:bg-white/5 transition-colors">Cancelar</button>
                  <button type="submit" disabled={isLimitReached || addContact.isPending} className="flex-[2] py-3 rounded-xl text-white font-bold accent-gradient hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed">
                    {addContact.isPending ? 'Salvando...' : 'Criar Cliente'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirm({ isOpen: false, id: '', name: '' })} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md glass-card p-8 shadow-2xl border-rose-500/20 text-center"
            >
              <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-rose-500/20 text-rose-500">
                <AlertTriangle className="w-8 h-8" />
              </div>

              <h2 className="text-2xl font-bold mb-3">Excluir Cliente?</h2>
              <p className="text-[rgb(var(--muted-foreground))] mb-8">
                Tem certeza que deseja remover <strong className="text-white">{deleteConfirm.name}</strong>? 
                Esta ação não poderá ser desfeita.
              </p>

              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setDeleteConfirm({ isOpen: false, id: '', name: '' })} 
                  className="flex-1 py-3 rounded-xl border border-white/10 font-semibold hover:bg-white/5 transition-colors text-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="button" 
                  onClick={confirmDelete}
                  disabled={deleteContact.isPending}
                  className="flex-1 py-3 rounded-xl bg-rose-500 text-white font-bold hover:bg-rose-600 transition-colors shadow-lg shadow-rose-500/20 text-sm"
                >
                  {deleteContact.isPending ? 'Excluindo...' : 'Sim, Excluir'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
