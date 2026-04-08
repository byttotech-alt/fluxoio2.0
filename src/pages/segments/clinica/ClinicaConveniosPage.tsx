import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type Convenio = {
  planName: string;
  operator: string;
  code: string;
  coverage: string;
  active: boolean;
};

export function ClinicaConveniosPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { records, isLoading, addRecord, updateRecord, deleteRecord } = useSegmentData<Convenio>('clinica', 'convenios', profile?.id);

  const [formData, setFormData] = useState<Convenio>({
    planName: '',
    operator: '',
    code: '',
    coverage: '',
    active: true
  });

  const filtered = records.filter(p => p.data.planName.toLowerCase().includes(searchTerm.toLowerCase()) || p.data.operator.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleOpenModal = (record?: { id: string, data: Convenio }) => {
    if (record) {
      setFormData(record.data);
      setEditingId(record.id);
    } else {
      setFormData({ planName: '', operator: '', code: '', coverage: '', active: true });
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.planName || !formData.operator) {
      toast.error('O plano e a operadora são obrigatórios.');
      return;
    }

    try {
      if (editingId) {
        await updateRecord({ id: editingId, newData: formData });
        toast.success('Convênio atualizado com sucesso!');
      } else {
        await addRecord(formData);
        toast.success('Convênio cadastrado e autorizado!');
      }
      setShowModal(false);
    } catch (error) {
      toast.error('Erro ao salvar convênio.');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir o credenciamento deste convênio?')) {
      try {
        await deleteRecord(id);
        toast.success('Convênio excluído.');
      } catch (error) {
        toast.error('Erro ao excluir convênio.');
      }
    }
  };

  const toggleAvailability = async (id: string, currentData: Convenio) => {
    try {
      await updateRecord({ id, newData: { ...currentData, active: !currentData.active } });
      toast.success(currentData.active ? 'Convênio suspenso.' : 'Convênio ativado!');
    } catch (error) {
      toast.error('Erro ao alterar status.');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Convênios e Planos</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Configure quais planos de saúde sua clínica aceita</p>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Adicionar Convênio
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar por operadora ou plano..."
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
              <ShieldCheck className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
            </div>
            <h3 className="text-lg font-medium mb-2">Clínica sem convênios</h3>
            <p className="text-[rgb(var(--muted-foreground))] mb-4">Registre os planos de saúde habilitados na sua clínica para acelerar o agendamento.</p>
            <button onClick={() => handleOpenModal()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" /> Cadastrar o primeiro
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgb(var(--border))]">
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Nome do Plano</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Operadora</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Cobertura</th>
                  <th className="text-center py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">ANS / Cód</th>
                  <th className="text-center py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Aceitando</th>
                  <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 transition-colors">
                    <td className="py-3 px-2 font-bold text-slate-100">{item.data.planName}</td>
                    <td className="py-3 px-2 font-medium">
                       <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: `${accentPrimary}15`, color: accentPrimary }}>
                         {item.data.operator}
                       </span>
                    </td>
                    <td className="py-3 px-2 text-[rgb(var(--muted-foreground))] max-w-[200px] truncate" title={item.data.coverage}>{item.data.coverage || '-'}</td>
                    <td className="py-3 px-2 text-center text-[rgb(var(--muted-foreground))] font-mono text-xs">{item.data.code || '-'}</td>
                    <td className="py-3 px-2 text-center">
                      <button onClick={() => toggleAvailability(item.id, item.data)} className="hover:scale-110 transition-transform">
                        {item.data.active ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-500 mx-auto opacity-50" />
                        )}
                      </button>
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
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-[rgb(var(--card))] border border-[rgb(var(--border))] rounded-2xl shadow-2xl z-50 p-6">
              
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Convênio' : 'Credenciar Operadora'}</h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Operadora / Seguradora</label>
                    <input value={formData.operator} onChange={e => setFormData({ ...formData, operator: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                      placeholder="Ex: Unimed, Bradesco..." />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Nome Específico do Plano</label>
                    <input value={formData.planName} onChange={e => setFormData({ ...formData, planName: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] text-slate-200"
                      placeholder="Ex: Unimed Nacional" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Código do Contrato / ANS (Opcional)</label>
                  <input value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] text-slate-200"
                    placeholder="Registro na agência de saúde" />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Detalhes de Cobertura (Carências, Exceções)</label>
                  <textarea value={formData.coverage} onChange={e => setFormData({ ...formData, coverage: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] h-20 resize-none text-slate-200"
                    placeholder="Detalhes dos serviços estéticos ou clínicos cobertos" />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input type="checkbox" id="activeConv" checked={formData.active} onChange={e => setFormData({ ...formData, active: e.target.checked })}
                    className="w-4 h-4 rounded border-[rgb(var(--border))] bg-[rgb(var(--background))] text-[var(--accent-primary)] focus:ring-[var(--accent-primary)]" />
                  <label htmlFor="activeConv" className="text-sm font-medium">Aceitar cadastros por este Convênio</label>
                </div>

                <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))]">
                  <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                    Cancelar
                  </button>
                  <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">
                    Salvar Cobertura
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
