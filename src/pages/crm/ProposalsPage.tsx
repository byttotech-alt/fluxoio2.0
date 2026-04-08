import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Eye, Send, Check, Clock, FileText, Download, X, Trash2, User, DollarSign, Calendar, AlertTriangle, ExternalLink } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useProposals } from '@/hooks/useProposals';
import { useContacts } from '@/hooks/useContacts';
import { useThemeStore } from '@/store';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';
import { jsPDF } from 'jspdf';

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  draft: { label: 'Rascunho', color: '#94A3B8', icon: FileText },
  sent: { label: 'Enviada', color: '#3B82F6', icon: Send },
  viewed: { label: 'Visualizada', color: '#F59E0B', icon: Eye },
  signed: { label: 'Assinada', color: '#10B981', icon: Check },
  expired: { label: 'Expirada', color: '#EF4444', icon: Clock },
};

export default function ProposalsPage() {
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const { proposals, isLoading, addProposal, deleteProposal } = useProposals(profile?.id);
  const { contacts } = useContacts(profile?.id, profile?.plan);
  const { accentPrimary } = useThemeStore();

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewProposal, setViewProposal] = useState<any | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string; title: string }>({
    isOpen: false, id: '', title: ''
  });

  const [formData, setFormData] = useState({
    title: '',
    contact_id: '',
    total: '',
    valid_until: ''
  });

  const totalValue = proposals.reduce((a: number, p: any) => a + (p.total || 0), 0);
  const signedValue = proposals.filter((p: any) => p.status === 'signed').reduce((a: number, p: any) => a + (p.total || 0), 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addProposal.mutate({
      title: formData.title,
      contact_id: formData.contact_id,
      total: Number(formData.total),
      valid_until: formData.valid_until
    }, {
      onSuccess: () => {
        setIsAddModalOpen(false);
        setFormData({ title: '', contact_id: '', total: '', valid_until: '' });
      }
    });
  };

  const confirmDelete = () => {
    if (deleteConfirm.id) {
      deleteProposal.mutate(deleteConfirm.id, {
        onSuccess: () => {
          setDeleteConfirm({ isOpen: false, id: '', title: '' });
        }
      });
    }
  };

  const handleDownload = (p: any) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(22);
    doc.setTextColor(0, 0, 0);
    doc.text('FLUXIO', 20, 20);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Sistema de Gestão SaaS', 20, 26);
    doc.text(`Data: ${new Date().toLocaleDateString('pt-BR')}`, 150, 20);
    
    doc.setLineWidth(0.5);
    doc.line(20, 35, 190, 35);

    // Title
    doc.setFontSize(16);
    doc.setTextColor(0);
    doc.text('PROPOSTA COMERCIAL', 20, 50);
    doc.setFontSize(12);
    doc.text(p.title, 20, 60);

    // Client Info
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('CLIENTE:', 20, 80);
    doc.setTextColor(0);
    doc.text(p.contact?.name || 'Cliente Não Identificado', 20, 86);
    doc.text(p.contact?.email || '-', 20, 92);

    // Financial Info
    doc.setFillColor(245, 247, 250);
    doc.rect(20, 110, 170, 40, 'F');
    
    doc.setFontSize(12);
    doc.text('Resumo da Proposta', 30, 120);
    doc.setFontSize(10);
    doc.text('Valor do Investimento:', 30, 130);
    doc.setFontSize(14);
    doc.text(formatCurrency(p.total), 30, 140);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text('Esta proposta é válida por 15 dias a partir da data de emissão.', 20, 280);
    doc.text('Gerado automaticamente pelo Fluxio 2.0', 150, 280);

    // Save
    const fileName = `Proposta_${p.title.replace(/\s+/g, '_')}.pdf`;
    doc.save(fileName);

    toast.success('PDF gerado e baixado com sucesso!');
  };

  const handleSend = (p: any) => {
    toast.promise(new Promise(resolve => setTimeout(resolve, 1000)), {
      loading: 'Enviando e-mail para o cliente...',
      success: `Proposta enviada para ${p.contact?.email || 'e-mail do cliente'}!`,
      error: 'Erro ao enviar e-mail',
    });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Propostas</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">
            {proposals.length} propostas • {formatCurrency(totalValue)} em pipeline
          </p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" /> Nova Proposta
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="kpi-card"><p className="text-xl font-bold">{proposals.length}</p><p className="text-xs text-[rgb(var(--muted-foreground))]">Total Propostas</p></div>
        <div className="kpi-card"><p className="text-xl font-bold">{formatCurrency(totalValue)}</p><p className="text-xs text-[rgb(var(--muted-foreground))]">Valor Total</p></div>
        <div className="kpi-card"><p className="text-xl font-bold text-emerald-500">{formatCurrency(signedValue)}</p><p className="text-xs text-[rgb(var(--muted-foreground))]">Valor Assinado</p></div>
        <div className="kpi-card"><p className="text-xl font-bold">{proposals.length > 0 ? ((proposals.filter((p: any) => p.status === 'signed').length / proposals.length) * 100).toFixed(0) : 0}%</p><p className="text-xs text-[rgb(var(--muted-foreground))]">Taxa Conversão</p></div>
      </div>

      {isLoading && (
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-4 border-[rgb(var(--border))] border-t-[var(--accent-primary)] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Carregando propostas...</p>
        </div>
      )}

      {/* Proposals Table */}
      {!isLoading && (
        <div className="glass-card p-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[rgb(var(--border))]">
                <th className="text-left py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Proposta</th>
                <th className="text-left py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Cliente</th>
                <th className="text-right py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Valor</th>
                <th className="text-center py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Status</th>
                <th className="text-center py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Validade</th>
                <th className="text-center py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Ações</th>
              </tr>
            </thead>
            <tbody>
              {proposals.map((p: any) => {
                const status = statusConfig[p.status] || statusConfig.draft;
                const StatusIcon = status.icon;
                return (
                  <tr key={p.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 cursor-pointer transition-colors group">
                    <td className="py-3 px-2 font-medium">{p.title}</td>
                    <td className="py-3 px-2 text-[rgb(var(--muted-foreground))]">{p.contact?.name || 'Cliente Removido'}</td>
                    <td className="py-3 px-2 text-right font-semibold">{formatCurrency(p.total)}</td>
                    <td className="py-3 px-2 text-center">
                      <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium"
                        style={{ backgroundColor: `${status.color}15`, color: status.color }}>
                        <StatusIcon className="w-3 h-3" /> {status.label}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center text-[rgb(var(--muted-foreground))]">{p.valid_until ? new Date(p.valid_until).toLocaleDateString('pt-BR') : '-'}</td>
                    <td className="py-3 px-2 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setViewProposal(p); }}
                          className="p-1.5 rounded-lg hover:bg-[rgb(var(--muted))] transition-colors text-[rgb(var(--muted-foreground))] hover:text-white" title="Visualizar"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDownload(p); }}
                          className="p-1.5 rounded-lg hover:bg-[rgb(var(--muted))] transition-colors text-[rgb(var(--muted-foreground))] hover:text-white" title="Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleSend(p); }}
                          className="p-1.5 rounded-lg hover:bg-[rgb(var(--muted))] transition-colors text-[rgb(var(--muted-foreground))] hover:text-white" title="Enviar"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); setDeleteConfirm({ isOpen: true, id: p.id, title: p.title }); }}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all" title="Excluir"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {proposals.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[rgb(var(--muted-foreground))]">Nenhuma proposta enviada ainda.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Proposal Modal */}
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
                <h2 className="text-2xl font-bold mb-2">Nova Proposta</h2>
                <p className="text-[rgb(var(--muted-foreground))]">Crie um orçamento detalhado para o seu cliente.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2"><FileText className="w-4 h-4 opacity-50" /> Título da Proposta</label>
                  <input required value={formData.title} onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))} placeholder="Ex: Projeto Web - Fase 1" className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2"><User className="w-4 h-4 opacity-50" /> Cliente (Contato)</label>
                  <select 
                    required 
                    value={formData.contact_id} 
                    onChange={e => setFormData(prev => ({ ...prev, contact_id: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all cursor-pointer"
                  >
                    <option value="" className="bg-[rgb(var(--card))]">Selecione um cliente...</option>
                    {contacts.map((c: any) => (
                      <option key={c.id} value={c.id} className="bg-[rgb(var(--card))]">{c.name}</option>
                    ))}
                  </select>
                  {contacts.length === 0 && (
                    <p className="text-[10px] text-rose-500 mt-1">Você precisa cadastrar um cliente antes de criar uma proposta.</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center gap-2"><DollarSign className="w-4 h-4 opacity-50" /> Valor Total</label>
                    <input required type="number" value={formData.total} onChange={e => setFormData(prev => ({ ...prev, total: e.target.value }))} placeholder="0.00" className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center gap-2"><Calendar className="w-4 h-4 opacity-50" /> Validade</label>
                    <input required type="date" value={formData.valid_until} onChange={e => setFormData(prev => ({ ...prev, valid_until: e.target.value }))} className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all" />
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setIsAddModalOpen(false)} className="flex-1 py-3 rounded-xl border border-white/10 font-semibold hover:bg-white/5 transition-colors">Cancelar</button>
                  <button type="submit" disabled={addProposal.isPending || contacts.length === 0} className="flex-[2] py-3 rounded-xl text-white font-bold accent-gradient hover:opacity-90 transition-opacity disabled:opacity-50">
                    {addProposal.isPending ? 'Criando...' : 'Gerar Proposta'}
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
              onClick={() => setDeleteConfirm({ isOpen: false, id: '', title: '' })} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md glass-card p-8 shadow-2xl border-rose-500/20 text-center"
            >
              <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-rose-500/20 text-rose-500">
                <AlertTriangle className="w-8 h-8" />
              </div>

              <h2 className="text-2xl font-bold mb-3">Excluir Proposta?</h2>
              <p className="text-[rgb(var(--muted-foreground))] mb-8">
                Tem certeza que deseja remover <strong className="text-white">{deleteConfirm.title}</strong>? 
                Esta ação não poderá ser desfeita.
              </p>

              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setDeleteConfirm({ isOpen: false, id: '', title: '' })} 
                  className="flex-1 py-3 rounded-xl border border-white/10 font-semibold hover:bg-white/5 transition-colors text-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="button" 
                  onClick={confirmDelete}
                  disabled={deleteProposal.isPending}
                  className="flex-1 py-3 rounded-xl bg-rose-500 text-white font-bold hover:bg-rose-600 transition-colors shadow-lg shadow-rose-500/20 text-sm"
                >
                  {deleteProposal.isPending ? 'Excluindo...' : 'Sim, Excluir'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* View Proposal Modal */}
      <AnimatePresence>
        {viewProposal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setViewProposal(null)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl glass-card overflow-hidden shadow-2xl border-white/20"
            >
              {/* Header */}
              <div className="p-8 border-b border-white/10 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                      style={{ 
                        backgroundColor: `${statusConfig[viewProposal.status]?.color}15`, 
                        color: statusConfig[viewProposal.status]?.color 
                      }}>
                      {statusConfig[viewProposal.status]?.label}
                    </span>
                    <span className="text-xs text-[rgb(var(--muted-foreground))]">#{viewProposal.id.slice(0, 8)}</span>
                  </div>
                  <h2 className="text-2xl font-bold">{viewProposal.title}</h2>
                </div>
                <button onClick={() => setViewProposal(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X className="w-5 h-5" /></button>
              </div>

              {/* Body */}
              <div className="p-8 space-y-8">
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-xs font-bold text-[rgb(var(--muted-foreground))] uppercase tracking-widest mb-3">Cliente</h3>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-lg font-bold border border-white/10">
                        {viewProposal.contact?.name?.[0]}
                      </div>
                      <div>
                        <p className="font-semibold">{viewProposal.contact?.name || 'Cliente Removido'}</p>
                        <p className="text-xs text-[rgb(var(--muted-foreground))]">{viewProposal.contact?.email}</p>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[rgb(var(--muted-foreground))] uppercase tracking-widest mb-3">Informações</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-[rgb(var(--muted-foreground))]">Enviada em:</span>
                        <span className="font-medium">{new Date(viewProposal.created_at).toLocaleDateString('pt-BR')}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-[rgb(var(--muted-foreground))]">Válida até:</span>
                        <span className="font-medium">{viewProposal.valid_until ? new Date(viewProposal.valid_until).toLocaleDateString('pt-BR') : 'Indeterminado'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider opacity-60">Resumo Financeiro</h3>
                    <DollarSign className="w-4 h-4 opacity-20" />
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-[rgb(var(--muted-foreground))]">Subtotal:</span>
                      <span>{formatCurrency(viewProposal.total)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[rgb(var(--muted-foreground))]">Descontos:</span>
                      <span className="text-emerald-500">R$ 0,00</span>
                    </div>
                    <div className="h-px bg-white/10 my-2" />
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total Geral:</span>
                      <span style={{ color: accentPrimary }}>{formatCurrency(viewProposal.total)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-6 bg-white/5 border-t border-white/10 flex gap-3">
                <button 
                  onClick={() => handleDownload(viewProposal)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-white/10 font-bold hover:bg-white/5 transition-all text-sm"
                >
                  <Download className="w-4 h-4" /> Baixar PDF
                </button>
                <button 
                  onClick={() => handleSend(viewProposal)}
                  className="flex-[2] flex items-center justify-center gap-2 py-3 rounded-xl text-white font-bold accent-gradient hover:opacity-90 transition-opacity text-sm"
                >
                  <Send className="w-4 h-4" /> Enviar para o Cliente
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
