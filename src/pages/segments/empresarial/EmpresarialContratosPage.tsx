import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, FileText, Calendar, DollarSign, UserCheck, ShieldCheck, AlertCircle, FileDown, Handshake } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { formatCurrency } from '@/lib/utils';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type Contrato = {
  title: string;
  counterparty: string;
  type: 'cliente' | 'fornecedor' | 'parceiro' | 'interno';
  value: number;
  expiryDate: string;
  status: 'ativo' | 'expirado' | 'renovacao' | 'cancelado';
};

export function EmpresarialContratosPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { records, isLoading, addRecord, updateRecord, deleteRecord } = useSegmentData<Contrato>('empresarial', 'contratos', profile?.id);

  const [formData, setFormData] = useState<Contrato>({
    title: '',
    counterparty: '',
    type: 'cliente',
    value: 0,
    expiryDate: new Date().toISOString().split('T')[0],
    status: 'ativo'
  });

  const filtered = records.filter(p => 
    p.data.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.data.counterparty.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (record?: { id: string, data: Contrato }) => {
    if (record) {
      setFormData(record.data);
      setEditingId(record.id);
    } else {
      setFormData({ title: '', counterparty: '', type: 'cliente', value: 0, expiryDate: new Date().toISOString().split('T')[0], status: 'ativo' });
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.counterparty) {
      toast.error('Preencha o título e a parte contratada.');
      return;
    }

    try {
      if (editingId) {
        await updateRecord({ id: editingId, newData: formData });
        toast.success('Contrato atualizado no sistema!');
      } else {
        await addRecord(formData);
        toast.success('Novo contrato registrado!');
      }
      setShowModal(false);
    } catch (error) {
      toast.error('Erro ao salvar contrato.');
    }
  };

  const statusMap = {
    ativo: { label: 'Vigente', color: 'bg-emerald-500/10 text-emerald-500', icon: <UserCheck className="w-3 h-3" /> },
    expirado: { label: 'Expirado', color: 'bg-red-500/10 text-red-500', icon: <AlertCircle className="w-3 h-3" /> },
    renovacao: { label: 'Em Renovação', color: 'bg-blue-500/10 text-blue-500', icon: <ShieldCheck className="w-3 h-3" /> },
    cancelado: { label: 'Cancelado', color: 'bg-slate-500/10 text-slate-500', icon: <FileText className="w-3 h-3" /> }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Contratos</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Centralize documentos, controle vencimentos e valores contratuais</p>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Novo Contrato
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar por título ou contratante..."
              className="pl-9 pr-4 py-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm w-64 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
            />
          </div>
        </div>

        {isLoading ? (
          <div className="py-12 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: accentPrimary }}></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center mx-auto mb-4 border border-[rgb(var(--border))]">
              <FileText className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
            </div>
            <h3 className="text-lg font-medium mb-2">Sem contratos ativos</h3>
            <p className="text-[rgb(var(--muted-foreground))] mb-4">Mantenha sua segurança jurídica em dia registrando seus acordos.</p>
            <button onClick={() => handleOpenModal()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" /> Registrar Primeiro
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgb(var(--border))]">
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Contrato / Finalidade</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Contratado / Parte</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Vencimento</th>
                  <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Valor Total</th>
                  <th className="text-center py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Status</th>
                  <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 transition-colors">
                    <td className="py-3 px-2">
                       <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-500/10 flex items-center justify-center">
                             <FileText className="w-4 h-4 text-slate-400" />
                          </div>
                          <span className="font-bold text-slate-100">{item.data.title}</span>
                       </div>
                    </td>
                    <td className="py-3 px-2">
                       <div className="flex items-center gap-1.5 text-xs text-slate-300">
                          <Handshake className="w-3.5 h-3.5" />
                          {item.data.counterparty}
                       </div>
                    </td>
                    <td className="py-3 px-2">
                       <div className="flex items-center gap-1.5 text-xs text-slate-400">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(item.data.expiryDate).toLocaleDateString('pt-BR')}
                       </div>
                    </td>
                    <td className="py-3 px-2 text-right font-black text-slate-100">
                      {formatCurrency(item.data.value)}
                    </td>
                    <td className="py-3 px-2 text-center">
                       <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider ${statusMap[item.data.status].color}`}>
                          {statusMap[item.data.status].icon}
                          {statusMap[item.data.status].label}
                       </span>
                    </td>
                    <td className="py-3 px-2 text-right">
                       <div className="flex items-center justify-end gap-2">
                        <button className="p-1.5 text-slate-400 hover:text-white bg-[rgb(var(--muted))] rounded-lg transition-colors">
                           <FileDown className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleOpenModal(item)} className="p-1.5 text-slate-400 hover:text-white bg-[rgb(var(--muted))] rounded-lg transition-colors">
                           <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={async () => { if(confirm('Arquivar este contrato permanentemente?')) await deleteRecord(item.id); }} className="p-1.5 text-slate-400 hover:text-red-500 bg-red-500/10 rounded-lg transition-colors">
                           <Trash2 className="w-4 h-4" />
                        </button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-[rgb(var(--card))] border border-[rgb(var(--border))] rounded-2xl shadow-2xl z-50 p-6">
              
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Contrato' : 'Novo Registro de Contrato'}</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Título do Instrumento Contratual</label>
                  <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Ex: Prestação de Serviço - Limpeza" />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Contratada / Parte Contrária</label>
                  <input value={formData.counterparty} onChange={e => setFormData({ ...formData, counterparty: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Nome da empresa ou pessoa..." />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Valor Total (R$)</label>
                    <input type="number" value={formData.value} onChange={e => setFormData({ ...formData, value: parseFloat(e.target.value) || 0 })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Vencimento / Término</label>
                    <input type="date" value={formData.expiryDate} onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] text-slate-200" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Tipo de Contrato</label>
                      <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                         className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                         <option value="cliente">💼 Cliente</option>
                         <option value="fornecedor">🚚 Fornecedor</option>
                         <option value="parceiro">🤝 Parceiro</option>
                         <option value="interno">🏢 Interno / RH</option>
                      </select>
                   </div>
                   <div>
                      <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Status Atual</label>
                      <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                         className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                         <option value="ativo">Ativo</option>
                         <option value="expirado">Expirado</option>
                         <option value="renovacao">Em Renovação</option>
                         <option value="cancelado">Cancelado</option>
                      </select>
                   </div>
                </div>

                <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))] mt-2">
                  <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                    Cancelar
                  </button>
                  <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">
                    Registrar Contrato
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
