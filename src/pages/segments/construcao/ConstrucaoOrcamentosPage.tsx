import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, FileText, CheckCircle, XCircle, Timer, FileDown, DollarSign } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { formatCurrency } from '@/lib/utils';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type OrcamentoItem = {
  description: string;
  category: 'material' | 'mao_de_obra' | 'outros';
  value: number;
};

type Orcamento = {
  title: string;
  client: string;
  status: 'rascunho' | 'enviado' | 'aprovado' | 'rejeitado';
  items: OrcamentoItem[];
  total: number;
};

export function ConstrucaoOrcamentosPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { records, isLoading, addRecord, updateRecord, deleteRecord } = useSegmentData<Orcamento>('construcao', 'orcamentos', profile?.id);

  const [formData, setFormData] = useState<Orcamento>({
    title: '',
    client: '',
    status: 'rascunho',
    items: [],
    total: 0
  });

  const [newItem, setNewItem] = useState<OrcamentoItem>({ description: '', category: 'material', value: 0 });

  const filtered = records.filter(p => 
    p.data.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.data.client.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (record?: { id: string, data: Orcamento }) => {
    if (record) {
      setFormData(record.data);
      setEditingId(record.id);
    } else {
      setFormData({ title: '', client: '', status: 'rascunho', items: [], total: 0 });
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleAddItem = () => {
    if (newItem.description && newItem.value > 0) {
      const updatedItems = [...formData.items, newItem];
      const newTotal = updatedItems.reduce((acc, i) => acc + i.value, 0);
      setFormData({ ...formData, items: updatedItems, total: newTotal });
      setNewItem({ description: '', category: 'material', value: 0 });
    }
  };

  const handleRemoveItem = (index: number) => {
    const updatedItems = formData.items.filter((_, i) => i !== index);
    const newTotal = updatedItems.reduce((acc, i) => acc + i.value, 0);
    setFormData({ ...formData, items: updatedItems, total: newTotal });
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.client || formData.items.length === 0) {
      toast.error('Preencha o título, cliente e adicione pelo menos um item.');
      return;
    }

    try {
      if (editingId) {
        await updateRecord({ id: editingId, newData: formData });
        toast.success('Orçamento atualizado!');
      } else {
        await addRecord(formData);
        toast.success('Orçamento salvo com sucesso!');
      }
      setShowModal(false);
    } catch (error) {
      toast.error('Erro ao salvar orçamento.');
    }
  };

  const statusMap = {
    rascunho: { label: 'Rascunho', color: 'bg-slate-500/10 text-slate-500', icon: <Timer className="w-3 h-3" /> },
    enviado: { label: 'Enviado', color: 'bg-blue-500/10 text-blue-500', icon: <FileText className="w-3 h-3" /> },
    aprovado: { label: 'Aprovado', color: 'bg-emerald-500/10 text-emerald-500', icon: <CheckCircle className="w-3 h-3" /> },
    rejeitado: { label: 'Rejeitado', color: 'bg-red-500/10 text-red-500', icon: <XCircle className="w-3 h-3" /> }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Orçamentos de Obra</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Envie propostas detalhadas e controle aprovações</p>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Novo Orçamento
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar orçamento ou cliente..."
              className="pl-9 pr-4 py-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm w-64 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
            />
          </div>
        </div>

        {isLoading ? (
          <div className="py-12 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: accentPrimary }}></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center mx-auto mb-4">
              <FileDown className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
            </div>
            <h3 className="text-lg font-medium mb-2">Nenhum orçamento</h3>
            <p className="text-[rgb(var(--muted-foreground))] mb-4">Crie sua primeira proposta comercial para apresentar ao seu cliente.</p>
            <button onClick={() => handleOpenModal()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" /> Novo Orçamento
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgb(var(--border))]">
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Orçamento/Obra</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Cliente</th>
                  <th className="text-center py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Itens</th>
                  <th className="text-center py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Status</th>
                  <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Total Estimado</th>
                  <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 transition-colors">
                    <td className="py-3 px-2 font-bold text-slate-100">{item.data.title}</td>
                    <td className="py-3 px-2 text-slate-300 font-medium">{item.data.client}</td>
                    <td className="py-3 px-2 text-center text-[rgb(var(--muted-foreground))]">{item.data.items?.length || 0} unid.</td>
                    <td className="py-3 px-2 text-center">
                       <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${statusMap[item.data.status].color}`}>
                         {statusMap[item.data.status].icon}
                         {statusMap[item.data.status].label}
                       </span>
                    </td>
                    <td className="py-3 px-2 text-right font-black text-slate-100">{formatCurrency(item.data.total)}</td>
                    <td className="py-3 px-2 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenModal(item)} className="p-1.5 text-[rgb(var(--muted-foreground))] hover:text-white hover:bg-[rgb(var(--muted))] rounded-lg transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={async () => { if(confirm('Excluir este orçamento?')) await deleteRecord(item.id); }} className="p-1.5 text-[rgb(var(--muted-foreground))] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors">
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
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] rounded-2xl shadow-2xl z-50 p-6 flex flex-col max-h-[90vh]">
              
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Detalhes' : 'Construir Nova Proposta'}</h3>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Título do Orçamento</label>
                  <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Ex: Reforma Cozinha Luxo" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Cliente Solicitante</label>
                  <input value={formData.client} onChange={e => setFormData({ ...formData, client: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Nome do Cliente" />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto pr-1 mb-4">
                 <div className="flex items-center gap-2 mb-4">
                    <input value={newItem.description} onChange={e => setNewItem({...newItem, description: e.target.value})}
                      className="flex-1 px-3 py-2 rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-xs" placeholder="Descrição do item (material ou mão de obra)" />
                    <select value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value as any})}
                      className="px-2 py-2 rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-[10px]">
                        <option value="material">📦 Material</option>
                        <option value="mao_de_obra">🔧 Mão de Obra</option>
                        <option value="outros">🔗 Outros</option>
                    </select>
                    <input type="number" value={newItem.value} onChange={e => setNewItem({...newItem, value: parseFloat(e.target.value) || 0})}
                      className="w-24 px-3 py-2 rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-xs" placeholder="R$ 0,00" />
                    <button onClick={handleAddItem} className="p-2 bg-[var(--accent-primary)] text-white rounded-lg hover:opacity-90 transition-opacity">
                       <Plus className="w-4 h-4" />
                    </button>
                 </div>

                 <div className="space-y-2">
                    {formData.items.map((item, id) => (
                       <div key={id} className="flex items-center justify-between p-3 rounded-xl border border-[rgb(var(--border))]/30 bg-[rgb(var(--muted))]/10">
                          <div className="flex-1">
                             <div className="flex items-center gap-2">
                                <span className={`text-[10px] uppercase font-bold ${item.category === 'material' ? 'text-blue-400' : 'text-amber-500'}`}>{item.category}</span>
                                <p className="text-sm text-slate-100 font-medium">{item.description}</p>
                             </div>
                          </div>
                          <div className="flex items-center gap-4">
                             <span className="text-sm font-black text-slate-300">{formatCurrency(item.value)}</span>
                             <button onClick={() => handleRemoveItem(id)} className="text-red-400 hover:text-red-500">
                                <Trash2 className="w-4 h-4" />
                             </button>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>

              <div className="flex items-center justify-between py-4 border-t border-[rgb(var(--border))] mt-2">
                 <div className="flex items-center gap-4">
                    <label className="text-xs font-bold text-[rgb(var(--muted-foreground))] uppercase tracking-widest">Status:</label>
                    <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as any})}
                       className="px-3 py-1.5 rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-xs font-bold">
                       <option value="rascunho">Rascunho</option>
                       <option value="enviado">Enviado p/ Cliente</option>
                       <option value="aprovado">Aprovado pelo Cliente</option>
                       <option value="rejeitado">Rejeitado</option>
                    </select>
                 </div>
                 <div className="text-right">
                    <p className="text-xs text-[rgb(var(--muted-foreground))] uppercase tracking-widest">Total Geral</p>
                    <p className="text-2xl font-black text-[var(--accent-primary)]">{formatCurrency(formData.total)}</p>
                 </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))] mt-4">
                <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                  Cancelar
                </button>
                <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">
                  Salvar Orçamento
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
