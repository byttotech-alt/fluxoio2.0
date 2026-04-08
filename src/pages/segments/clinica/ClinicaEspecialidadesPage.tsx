import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, CheckCircle2, XCircle, Stethoscope } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type Speciality = {
  name: string;
  professional: string;
  documentNumber: string; // CRM/CRO
  active: boolean;
};

export function ClinicaEspecialidadesPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { records, isLoading, addRecord, updateRecord, deleteRecord } = useSegmentData<Speciality>('clinica', 'especialidades', profile?.id);

  const [formData, setFormData] = useState<Speciality>({
    name: '',
    professional: '',
    documentNumber: '',
    active: true
  });

  const filtered = records.filter(p => p.data.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.data.professional.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleOpenModal = (record?: { id: string, data: Speciality }) => {
    if (record) {
      setFormData(record.data);
      setEditingId(record.id);
    } else {
      setFormData({ name: '', professional: '', documentNumber: '', active: true });
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.professional || !formData.documentNumber) {
      toast.error('Preencha os campos Especialidade, Profissional e Registro.');
      return;
    }

    try {
      if (editingId) {
        await updateRecord({ id: editingId, newData: formData });
        toast.success('Especialidade atualizada com sucesso!');
      } else {
        await addRecord(formData);
        toast.success('Especialidade cadastrada com sucesso!');
      }
      setShowModal(false);
    } catch (error) {
      toast.error('Erro ao salvar especialidade.');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta especialidade clínica?')) {
      try {
        await deleteRecord(id);
        toast.success('Especialidade excluída.');
      } catch (error) {
        toast.error('Erro ao excluir especialidade.');
      }
    }
  };

  const toggleAvailability = async (id: string, currentData: Speciality) => {
    try {
      await updateRecord({ id, newData: { ...currentData, active: !currentData.active } });
      toast.success(currentData.active ? 'Especialidade desativada.' : 'Especialidade reativada!');
    } catch (error) {
      toast.error('Erro ao alterar status.');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Especialidades Clínicas</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Gerencie as áreas de atendimento e os profissionais da clínica</p>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Adicionar Especialidade
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar especialidade ou médico..."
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
              <Stethoscope className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
            </div>
            <h3 className="text-lg font-medium mb-2">Nenhuma especialidade</h3>
            <p className="text-[rgb(var(--muted-foreground))] mb-4">Ainda não há especialidades ou clínicos cadastrados no escopo da sua licença.</p>
            <button onClick={() => handleOpenModal()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" /> Cadastrar a primeira
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgb(var(--border))]">
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Especialidade</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Profissional Responsável</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">CRM/CRO</th>
                  <th className="text-center py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Status Ativo</th>
                  <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 transition-colors">
                    <td className="py-3 px-2 font-medium">{item.data.name}</td>
                    <td className="py-3 px-2 text-slate-300">{item.data.professional}</td>
                    <td className="py-3 px-2 text-[rgb(var(--muted-foreground))]">{item.data.documentNumber}</td>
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
              
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Especialidade' : 'Novos Médicos e Especialidades'}</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Nome da Especialidade</label>
                  <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Ex: Dermatologia, Ortodontia..." />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Profissional Responsável (Nome)</label>
                  <input value={formData.professional} onChange={e => setFormData({ ...formData, professional: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Ex: Dra. Ana Sofia" />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Registro no Conselho (CRM/CRO)</label>
                  <input value={formData.documentNumber} onChange={e => setFormData({ ...formData, documentNumber: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] text-slate-200"
                    placeholder="Ex: CRM-SP 12345" />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input type="checkbox" id="active" checked={formData.active} onChange={e => setFormData({ ...formData, active: e.target.checked })}
                    className="w-4 h-4 rounded border-[rgb(var(--border))] bg-[rgb(var(--background))] text-[var(--accent-primary)] focus:ring-[var(--accent-primary)]" />
                  <label htmlFor="active" className="text-sm font-medium">Especialidade Ativa na Clínica</label>
                </div>

                <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))]">
                  <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                    Cancelar
                  </button>
                  <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">
                    Salvar Especialidade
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
