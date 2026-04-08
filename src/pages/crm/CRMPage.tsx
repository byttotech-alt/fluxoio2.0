import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Filter, MoreHorizontal, DollarSign, Phone, Mail, Building2, Flame, Snowflake, X, Trash2, AlertTriangle, Target, User, Globe } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useLeads } from '@/hooks/useLeads';
import { useThemeStore } from '@/store';
import { formatCurrency, getInitials, generateAvatarColor } from '@/lib/utils';

const stages = [
  { id: 'prospecting', label: 'Prospecção', color: '#3B82F6' },
  { id: 'qualification', label: 'Qualificação', color: '#F59E0B' },
  { id: 'proposal', label: 'Proposta', color: '#A855F7' },
  { id: 'negotiation', label: 'Negociação', color: '#06B6D4' },
  { id: 'won', label: 'Ganho ✅', color: '#10B981' },
  { id: 'lost', label: 'Perdido ❌', color: '#EF4444' },
];

export default function CRMPage() {
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const { leads, isLoading, addLead, updateLeadStage, deleteLead } = useLeads(profile?.id);
  const { accentPrimary } = useThemeStore();
  
  const [draggedLead, setDraggedLead] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sourceFilter, setSourceFilter] = useState('Todas');
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string; name: string }>({
    isOpen: false, id: '', name: ''
  });

  const [formData, setFormData] = useState({
    name: '',
    company: '',
    value: '',
    source: 'Website',
    stage: 'prospecting'
  });

  const filteredLeads = (leads as any[]).filter((l: any) => {
    const matchesSearch = l.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         (l.company?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesSource = sourceFilter === 'Todas' || l.source === sourceFilter;
    return matchesSearch && matchesSource;
  });

  const getStageLeads = (stageId: string) => (filteredLeads as any[]).filter((l: any) => l.stage === stageId);
  const totalPipeline = (filteredLeads as any[]).filter((l: any) => !['won', 'lost'].includes(l.stage)).reduce((a: number, l: any) => a + (l.value || 0), 0);
  const conversionRate = filteredLeads.length > 0 ? (((filteredLeads as any[]).filter((l: any) => l.stage === 'won').length / filteredLeads.length) * 100) : 0;

  const handleDrop = (e: React.DragEvent, targetStage: string) => {
    e.preventDefault();
    if (draggedLead) {
      updateLeadStage.mutate({ id: draggedLead, stage: targetStage });
      setDraggedLead(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addLead.mutate({
      name: formData.name,
      company: formData.company,
      value: Number(formData.value),
      source: formData.source,
      stage: formData.stage
    }, {
      onSuccess: () => {
        setIsAddModalOpen(false);
        setFormData({ name: '', company: '', value: '', source: 'Website', stage: 'prospecting' });
      }
    });
  };

  const confirmDelete = () => {
    if (deleteConfirm.id) {
      deleteLead.mutate(deleteConfirm.id, {
        onSuccess: () => {
          setDeleteConfirm({ isOpen: false, id: '', name: '' });
        }
      });
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Vendas & CRM</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">
            Pipeline: {formatCurrency(totalPipeline)} • Conversão: {conversionRate.toFixed(0)}%
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative group flex-1 md:flex-none md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))] group-focus-within:text-[var(--accent-primary)] transition-colors" />
            <input 
              type="text" 
              placeholder="Buscar por nome ou empresa..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all text-sm"
            />
          </div>

          <div className="relative group">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))] group-hover:text-[var(--accent-primary)] transition-colors" />
            <select 
              value={sourceFilter}
              onChange={e => setSourceFilter(e.target.value)}
              className="pl-10 pr-8 py-2 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all text-sm appearance-none cursor-pointer hover:bg-white/10"
            >
              <option value="Todas" className="bg-[rgb(var(--card))]">Todas as Origens</option>
              <option value="Website" className="bg-[rgb(var(--card))]">Website</option>
              <option value="LinkedIn" className="bg-[rgb(var(--card))]">LinkedIn</option>
              <option value="Indicação" className="bg-[rgb(var(--card))]">Indicação</option>
              <option value="Google Ads" className="bg-[rgb(var(--card))]">Google Ads</option>
              <option value="Instagram" className="bg-[rgb(var(--card))]">Instagram</option>
            </select>
          </div>

          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Novo Lead
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-4 border-[rgb(var(--border))] border-t-[var(--accent-primary)] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Carregando pipeline...</p>
        </div>
      )}

      {/* Kanban Board */}
      {!isLoading && (
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin min-h-[calc(100vh-250px)]">
          {stages.map(stage => {
            const stageLeads = getStageLeads(stage.id);
            const stageValue = (stageLeads as any[]).reduce((a, l) => a + (l.value || 0), 0);
            return (
              <div 
                key={stage.id} 
                className="flex-shrink-0 w-72"
                onDrop={(e) => handleDrop(e, stage.id)}
                onDragOver={handleDragOver}
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: stage.color }} />
                    <h3 className="font-semibold text-sm">{stage.label}</h3>
                    <span className="text-xs px-1.5 py-0.5 rounded-full bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))]">
                      {stageLeads.length}
                    </span>
                  </div>
                  <span className="text-xs text-[rgb(var(--muted-foreground))]">{formatCurrency(stageValue)}</span>
                </div>

                <div className="space-y-3 min-h-[500px] p-2 rounded-2xl bg-[rgb(var(--muted))]/10 border border-white/5">
                  {stageLeads.map((lead: any) => (
                    <motion.div
                      key={lead.id}
                      layout
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`glass-card p-4 cursor-grab active:cursor-grabbing hover:shadow-lg transition-shadow border-white/10 group ${draggedLead === lead.id ? 'opacity-40' : ''}`}
                      draggable
                      onDragStart={() => setDraggedLead(lead.id)}
                      onDragEnd={() => setDraggedLead(null)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-[10px] font-bold shadow-sm"
                            style={{ backgroundColor: generateAvatarColor(lead.name) }}>
                            {getInitials(lead.name)}
                          </div>
                          <div className="min-w-0 pr-6">
                            <p className="text-sm font-semibold leading-tight truncate">{lead.name}</p>
                            <p className="text-[10px] text-[rgb(var(--muted-foreground))] truncate">{lead.company || '--'}</p>
                          </div>
                        </div>
                        <button 
                          onClick={(e) => { e.stopPropagation(); setDeleteConfirm({ isOpen: true, id: lead.id, name: lead.name }); }}
                          className="absolute top-3 right-3 p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-sm font-bold" style={{ color: accentPrimary }}>{formatCurrency(lead.value || 0)}</span>
                        <div className="flex items-center gap-1.5">
                          {lead.source && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[rgb(var(--muted-foreground))] uppercase tracking-wider">
                              {lead.source}
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {stageLeads.length === 0 && (
                    <div className="h-20 flex items-center justify-center border-2 border-dashed border-white/5 rounded-xl text-[rgb(var(--muted-foreground))] text-[10px] uppercase tracking-widest italic">
                      Solte aqui
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Lead Modal */}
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
                <h2 className="text-2xl font-bold mb-2">Novo Lead</h2>
                <p className="text-[rgb(var(--muted-foreground))]">Adicione uma nova oportunidade de negócio ao pipeline.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2"><User className="w-4 h-4 opacity-50" /> Nome do Prospect</label>
                  <input required value={formData.name} onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))} placeholder="Ex: Lucas Ferreira" className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2"><Building2 className="w-4 h-4 opacity-50" /> Empresa</label>
                  <input value={formData.company} onChange={e => setFormData(prev => ({ ...prev, company: e.target.value }))} placeholder="Ex: Tech Solutions Ltda" className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center gap-2"><DollarSign className="w-4 h-4 opacity-50" /> Valor Estimado</label>
                    <input required type="number" value={formData.value} onChange={e => setFormData(prev => ({ ...prev, value: e.target.value }))} placeholder="0.00" className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center gap-2"><Globe className="w-4 h-4 opacity-50" /> Origem</label>
                    <select value={formData.source} onChange={e => setFormData(prev => ({ ...prev, source: e.target.value }))} className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all cursor-pointer">
                      <option value="Website" className="bg-[rgb(var(--card))]">Website</option>
                      <option value="LinkedIn" className="bg-[rgb(var(--card))]">LinkedIn</option>
                      <option value="Indicação" className="bg-[rgb(var(--card))]">Indicação</option>
                      <option value="Google Ads" className="bg-[rgb(var(--card))]">Google Ads</option>
                      <option value="Instagram" className="bg-[rgb(var(--card))]">Instagram</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2"><Target className="w-4 h-4 opacity-50" /> Estágio Inicial</label>
                  <select value={formData.stage} onChange={e => setFormData(prev => ({ ...prev, stage: e.target.value }))} className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all cursor-pointer">
                    {stages.map(s => (
                      <option key={s.id} value={s.id} className="bg-[rgb(var(--card))]">{s.label}</option>
                    ))}
                  </select>
                </div>

                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setIsAddModalOpen(false)} className="flex-1 py-3 rounded-xl border border-white/10 font-semibold hover:bg-white/5 transition-colors">Cancelar</button>
                  <button type="submit" disabled={addLead.isPending} className="flex-[2] py-3 rounded-xl text-white font-bold accent-gradient hover:opacity-90 transition-opacity">
                    {addLead.isPending ? 'Criando...' : 'Adicionar ao Pipeline'}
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

              <h2 className="text-2xl font-bold mb-3">Remover Lead?</h2>
              <p className="text-[rgb(var(--muted-foreground))] mb-8">
                Tem certeza que deseja excluir <strong className="text-white">{deleteConfirm.name}</strong>? 
                Isso removerá todo o histórico de negociação do pipeline.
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
                  disabled={deleteLead.isPending}
                  className="flex-1 py-3 rounded-xl bg-rose-500 text-white font-bold hover:bg-rose-600 transition-colors shadow-lg shadow-rose-500/20 text-sm"
                >
                  {deleteLead.isPending ? 'Excluindo...' : 'Sim, Excluir'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
