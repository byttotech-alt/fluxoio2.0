import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, HardHat, MapPin, Calendar, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type Obra = {
  name: string;
  client: string;
  address: string;
  status: 'planejamento' | 'em_andamento' | 'concordancia' | 'finalizado' | 'atrasado';
  expectedEnd: string;
};

export function ConstrucaoObrasPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { records, isLoading, addRecord, updateRecord, deleteRecord } = useSegmentData<Obra>('construcao', 'obras', profile?.id);

  const [formData, setFormData] = useState<Obra>({
    name: '',
    client: '',
    address: '',
    status: 'planejamento',
    expectedEnd: new Date().toISOString().split('T')[0]
  });

  const filtered = records.filter(p => 
    p.data.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.data.client.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (record?: { id: string, data: Obra }) => {
    if (record) {
      setFormData(record.data);
      setEditingId(record.id);
    } else {
      setFormData({ name: '', client: '', address: '', status: 'planejamento', expectedEnd: new Date().toISOString().split('T')[0] });
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.client) {
      toast.error('Preencha o nome da obra e o cliente.');
      return;
    }

    try {
      if (editingId) {
        await updateRecord({ id: editingId, newData: formData });
        toast.success('Dados da obra atualizados!');
      } else {
        await addRecord(formData);
        toast.success('Nova obra cadastrada no sistema!');
      }
      setShowModal(false);
    } catch (error) {
      toast.error('Erro ao salvar obra.');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este registro de obra?')) {
      try {
        await deleteRecord(id);
        toast.success('Obra excluída.');
      } catch (error) {
        toast.error('Erro ao excluir obra.');
      }
    }
  };

  const statusMap = {
    planejamento: { label: 'Planejamento', icon: <Clock className="w-3.5 h-3.5" />, color: 'bg-blue-500/10 text-blue-500' },
    em_andamento: { label: 'Em Andamento', icon: <HardHat className="w-3.5 h-3.5" />, color: 'bg-amber-500/10 text-amber-500' },
    concordancia: { label: 'Aprovação', icon: <AlertCircle className="w-3.5 h-3.5" />, color: 'bg-purple-500/10 text-purple-500' },
    finalizado: { label: 'Finalizado', icon: <CheckCircle2 className="w-3.5 h-3.5" />, color: 'bg-emerald-500/10 text-emerald-500' },
    atrasado: { label: 'Atrasado', icon: <AlertCircle className="w-3.5 h-3.5" />, color: 'bg-red-500/10 text-red-500' }
  };

  const getStatusBadge = (status: keyof typeof statusMap) => {
    const config = statusMap[status] || statusMap.planejamento;
    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-semibold ${config.color}`}>
        {config.icon}
        {config.label}
      </span>
    );
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Obras</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Gerencie locais, prazos e status dos seus projetos</p>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Nova Obra
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar obra ou cliente..."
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
              <HardHat className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
            </div>
            <h3 className="text-lg font-medium mb-2">Nenhuma obra encontrada</h3>
            <p className="text-[rgb(var(--muted-foreground))] mb-4">Inicie o cadastro da sua primeira obra para começar a gerenciar.</p>
            <button onClick={() => handleOpenModal()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" /> Cadastrar Agora
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgb(var(--border))]">
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Nome da Obra</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Cliente</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Endereço</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Previsão Entrega</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Status</th>
                  <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 transition-colors">
                    <td className="py-3 px-2 font-bold text-slate-100">{item.data.name}</td>
                    <td className="py-3 px-2 text-slate-300">{item.data.client}</td>
                    <td className="py-3 px-2">
                       <div className="flex items-center gap-1.5 text-xs text-[rgb(var(--muted-foreground))] max-w-[180px] truncate" title={item.data.address}>
                         <MapPin className="w-3 h-3 flex-shrink-0" />
                         {item.data.address}
                       </div>
                    </td>
                    <td className="py-3 px-2">
                       <div className="flex items-center gap-1.5 text-xs text-slate-300">
                         <Calendar className="w-3.5 h-3.5" />
                         {new Date(item.data.expectedEnd).toLocaleDateString('pt-BR')}
                       </div>
                    </td>
                    <td className="py-3 px-2">
                      {getStatusBadge(item.data.status)}
                    </td>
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
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-[rgb(var(--card))] border border-[rgb(var(--border))] rounded-2xl shadow-2xl z-50 p-6 flex flex-col max-h-[90vh]">
              
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Registro de Obra' : 'Nova Obra'}</h3>
              
              <div className="space-y-4 overflow-y-auto scrollbar-thin pr-1 pb-1">
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Nome da Obra (Identificador)</label>
                  <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Ex: Edifício Central Park - Apto 402" />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Cliente Responsável</label>
                  <input value={formData.client} onChange={e => setFormData({ ...formData, client: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Nome do contratante" />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Endereço da Obra</label>
                  <input value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Rua, Número, Bairro - Cidade" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Previsão Finalização</label>
                    <input type="date" value={formData.expectedEnd} onChange={e => setFormData({ ...formData, expectedEnd: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] text-slate-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Status da Obra</label>
                    <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                        <option value="planejamento">🗂️ Planejamento</option>
                        <option value="em_andamento">🏗️ Em Andamento</option>
                        <option value="concordancia">📋 Em Aprovação</option>
                        <option value="finalizado">✅ Finalizado</option>
                        <option value="atrasado">⚠️ Atrasado</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))] mt-4">
                <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                  Cancelar
                </button>
                <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">
                  Salvar Obra
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
