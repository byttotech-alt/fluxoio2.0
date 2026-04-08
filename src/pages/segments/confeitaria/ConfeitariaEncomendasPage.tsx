import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Filter, CalendarDays, CheckCircle2, CircleDashed, CheckCircle, Package, Edit2, Trash2 } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { formatCurrency } from '@/lib/utils';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type Encomenda = {
  clientName: string;
  itemName: string;
  deliveryDate: string;
  status: 'pendente' | 'confirmado' | 'entregue';
  value: number;
};

export function ConfeitariaEncomendasPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { records, isLoading, addRecord, updateRecord, deleteRecord } = useSegmentData<Encomenda>('confeitaria', 'encomendas', profile?.id);

  const [formData, setFormData] = useState<Encomenda>({
    clientName: '',
    itemName: '',
    deliveryDate: new Date().toISOString().split('T')[0],
    status: 'pendente',
    value: 0
  });

  const filtered = records.filter(p => {
    const matchesSearch = p.data.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || p.data.itemName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.data.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenModal = (record?: { id: string, data: Encomenda }) => {
    if (record) {
      setFormData(record.data);
      setEditingId(record.id);
    } else {
      setFormData({ clientName: '', itemName: '', deliveryDate: new Date().toISOString().split('T')[0], status: 'pendente', value: 0 });
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.clientName || !formData.itemName || formData.value <= 0) {
      toast.error('Preencha os campos de cliente, item e valor corretamente.');
      return;
    }

    try {
      if (editingId) {
        await updateRecord({ id: editingId, newData: formData });
        toast.success('Encomenda atualizada com sucesso!');
      } else {
        await addRecord(formData);
        toast.success('Nova encomenda registrada!');
      }
      setShowModal(false);
    } catch (error) {
      toast.error('Erro ao salvar encomenda.');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja cancelar e excluir esta encomenda?')) {
      try {
        await deleteRecord(id);
        toast.success('Encomenda excluída do sistema.');
      } catch (error) {
        toast.error('Erro ao excluir encomenda.');
      }
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'pendente': return <span className="text-xs px-2 py-1 rounded-full bg-amber-500/10 text-amber-500 flex items-center gap-1 w-fit"><CircleDashed className="w-3 h-3" /> Pendente</span>;
      case 'confirmado': return <span className="text-xs px-2 py-1 rounded-full bg-blue-500/10 text-blue-500 flex items-center gap-1 w-fit"><CheckCircle2 className="w-3 h-3" /> Confirmado</span>;
      case 'entregue': return <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center gap-1 w-fit"><CheckCircle className="w-3 h-3" /> Entregue</span>;
      default: return null;
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Encomendas</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Controle seus pedidos e prazos de entrega</p>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Nova Encomenda
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar cliente ou item..."
              className="pl-9 pr-4 py-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm w-64 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <select 
              value={statusFilter} 
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            >
              <option value="all">Todos os Status</option>
              <option value="pendente">Pendentes</option>
              <option value="confirmado">Confirmados</option>
              <option value="entregue">Entregues</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="py-12 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: accentPrimary }}></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
            </div>
            <h3 className="text-lg font-medium mb-2">Nenhuma encomenda encontrada</h3>
            <p className="text-[rgb(var(--muted-foreground))] mb-4">Que tal registrar o seu primeiro pedido do dia?</p>
            <button onClick={() => handleOpenModal()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" /> Nova Encomenda
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgb(var(--border))]">
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Cliente</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Item/Pedido</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Data de Entrega</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Status</th>
                  <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Valor (R$)</th>
                  <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 transition-colors">
                    <td className="py-3 px-2 font-medium">{item.data.clientName}</td>
                    <td className="py-3 px-2 text-[rgb(var(--muted-foreground))]">{item.data.itemName}</td>
                    <td className="py-3 px-2">
                       <span className="flex items-center gap-1.5 text-slate-300">
                         <CalendarDays className="w-3.5 h-3.5" />
                         {new Date(item.data.deliveryDate).toLocaleDateString('pt-BR')}
                       </span>
                    </td>
                    <td className="py-3 px-2">
                      {getStatusBadge(item.data.status)}
                    </td>
                    <td className="py-3 px-2 text-right font-semibold">{formatCurrency(item.data.value)}</td>
                    <td className="py-3 px-2 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenModal(item)} className="p-1.5 text-[rgb(var(--muted-foreground))] hover:text-white hover:bg-[rgb(var(--muted))] rounded-lg transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(item.id)} className="p-1.5 text-[rgb(var(--muted-foreground))] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors">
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
              
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Encomenda' : 'Nova Encomenda'}</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Nome do Cliente</label>
                  <input value={formData.clientName} onChange={e => setFormData({ ...formData, clientName: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Ex: João da Silva" />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Descrição do Pedido Principal</label>
                  <input value={formData.itemName} onChange={e => setFormData({ ...formData, itemName: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Ex: Bolo de casamento 3 andares - Sabor Nozes" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Data Prevista de Entrega</label>
                    <input type="date" value={formData.deliveryDate} onChange={e => setFormData({ ...formData, deliveryDate: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] text-slate-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Valor Total (R$)</label>
                    <input type="number" step="0.01" value={formData.value} onChange={e => setFormData({ ...formData, value: parseFloat(e.target.value) || 0 })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Status da Encomenda</label>
                  <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                      <option value="pendente">Aguardando Produção (Pendente)</option>
                      <option value="confirmado">Em Produção (Confirmado)</option>
                      <option value="entregue">Finalizado (Entregue)</option>
                  </select>
                </div>

                <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))]">
                  <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                    Cancelar
                  </button>
                  <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">
                    Salvar Encomenda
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
