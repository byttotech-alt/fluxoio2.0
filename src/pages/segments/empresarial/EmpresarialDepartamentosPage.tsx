import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, Building2, User, Users, DollarSign, PieChart } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { formatCurrency } from '@/lib/utils';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type Departamento = {
  name: string;
  head: string;
  staffCount: number;
  budget: number;
};

export function EmpresarialDepartamentosPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { records, isLoading, addRecord, updateRecord, deleteRecord } = useSegmentData<Departamento>('empresarial', 'departamentos', profile?.id);

  const [formData, setFormData] = useState<Departamento>({
    name: '',
    head: '',
    staffCount: 0,
    budget: 0
  });

  const filtered = records.filter(p => 
    p.data.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.data.head.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (record?: { id: string, data: Departamento }) => {
    if (record) {
      setFormData(record.data);
      setEditingId(record.id);
    } else {
      setFormData({ name: '', head: '', staffCount: 0, budget: 0 });
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      toast.error('O nome do departamento é obrigatório.');
      return;
    }

    try {
      if (editingId) {
        await updateRecord({ id: editingId, newData: formData });
        toast.success('Departamento atualizado!');
      } else {
        await addRecord(formData);
        toast.success('Novo departamento estruturado!');
      }
      setShowModal(false);
    } catch (error) {
      toast.error('Erro ao salvar departamento.');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Estrutura de Departamentos</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Gerencie as divisões corporativas e orçamentos anuais</p>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Novo Departamento
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar por departamento ou gestor..."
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
            <div className="w-16 h-16 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
            </div>
            <h3 className="text-lg font-medium mb-2">Estrutura vazia</h3>
            <p className="text-[rgb(var(--muted-foreground))] mb-4">Inicie o registro das áreas da sua empresa para alocar colaboradores.</p>
            <button onClick={() => handleOpenModal()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" /> Criar Área
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(item => (
              <div key={item.id} className="glass-card p-5 group hover:border-[var(--accent-primary)] transition-all">
                 <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[rgb(var(--muted))] flex items-center justify-center">
                       <Building2 className="w-5 h-5 text-slate-400" />
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleOpenModal(item)} className="p-1.5 text-slate-400 hover:text-white bg-[rgb(var(--muted))] rounded-lg transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={async () => { if(confirm('Remover departamento?')) await deleteRecord(item.id); }} className="p-1.5 text-slate-400 hover:text-red-500 bg-red-500/10 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                 </div>

                 <h3 className="font-bold text-lg text-slate-100 mb-1">{item.data.name}</h3>
                 <p className="text-xs text-slate-500 mb-6 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" /> Gestor: <span className="text-slate-300 font-medium">{item.data.head || 'Não definido'}</span>
                 </p>

                 <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[rgb(var(--border))]/50">
                    <div>
                       <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1 flex items-center gap-1"><Users className="w-3 h-3" /> Time</p>
                       <p className="text-sm font-bold text-slate-200">{item.data.staffCount} pessoas</p>
                    </div>
                    <div>
                       <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1 flex items-center gap-1"><DollarSign className="w-3 h-3" /> Budget</p>
                       <p className="text-sm font-bold text-emerald-500">{formatCurrency(item.data.budget)}</p>
                    </div>
                 </div>
              </div>
            ))}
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
              
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Departamento' : 'Nova Área / Divisão'}</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Nome do Departamento</label>
                  <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Ex: Recursos Humanos, Marketing..." />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Head de Departamento (Gestor)</label>
                  <input value={formData.head} onChange={e => setFormData({ ...formData, head: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Nome do responsável..." />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Quantidade de Pessoas</label>
                    <input type="number" value={formData.staffCount} onChange={e => setFormData({ ...formData, staffCount: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Budget Mensal (R$)</label>
                    <input type="number" value={formData.budget} onChange={e => setFormData({ ...formData, budget: parseFloat(e.target.value) || 0 })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))] mt-2">
                  <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                    Cancelar
                  </button>
                  <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">
                    Salvar Área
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
