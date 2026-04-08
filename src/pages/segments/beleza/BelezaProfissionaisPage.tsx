import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, UserCheck, Scissors, User, Camera } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type Profissional = {
  name: string;
  specialities: string[];
  status: 'ativo' | 'indisponivel' | 'ferias';
  photoUrl: string;
};

export function BelezaProfissionaisPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { records, isLoading, addRecord, updateRecord, deleteRecord } = useSegmentData<Profissional>('beleza', 'profissionais', profile?.id);

  const [formData, setFormData] = useState<Profissional>({
    name: '',
    specialities: [],
    status: 'ativo',
    photoUrl: ''
  });

  const [specInput, setSpecInput] = useState('');

  const filtered = records.filter(p => 
    p.data.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.data.specialities.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleOpenModal = (record?: { id: string, data: Profissional }) => {
    if (record) {
      setFormData(record.data);
      setEditingId(record.id);
    } else {
      setFormData({ name: '', specialities: [], status: 'ativo', photoUrl: '' });
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleAddSpec = () => {
    if (specInput && !formData.specialities.includes(specInput)) {
      setFormData({ ...formData, specialities: [...formData.specialities, specInput] });
      setSpecInput('');
    }
  };

  const handleRemoveSpec = (spec: string) => {
    setFormData({ ...formData, specialities: formData.specialities.filter(s => s !== spec) });
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      toast.error('Preencha o nome do profissional.');
      return;
    }

    try {
      if (editingId) {
        await updateRecord({ id: editingId, newData: formData });
        toast.success('Profissional atualizado com sucesso!');
      } else {
        await addRecord(formData);
        toast.success('Profissional adicionado!');
      }
      setShowModal(false);
    } catch (error) {
      toast.error('Erro ao salvar profissional.');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja remover este profissional?')) {
      try {
        await deleteRecord(id);
        toast.success('Profissional removido.');
      } catch (error) {
        toast.error('Erro ao remover profissional.');
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ativo': return 'text-emerald-500 bg-emerald-500/10';
      case 'indisponivel': return 'text-red-500 bg-red-500/10';
      case 'ferias': return 'text-amber-500 bg-amber-500/10';
      default: return 'text-slate-500 bg-slate-500/10';
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Profissionais</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Equipe e especialistas da sua estética</p>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Adicionar Profissional
        </button>
      </div>

      <div className="flex items-center justify-between mb-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
          <input 
            value={searchTerm} 
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar por nome ou especialidade..."
            className="pl-9 pr-4 py-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm w-64 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
          />
        </div>
      </div>

      {isLoading ? (
        <div className="py-12 flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: accentPrimary }}></div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 glass-card">
          <div className="w-16 h-16 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center mx-auto mb-4">
            <UserCheck className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
          </div>
          <h3 className="text-lg font-medium mb-2">Nenhum profissional cadastrado</h3>
          <p className="text-[rgb(var(--muted-foreground))] mb-4">Cadastre sua equipe para gerenciar agendamentos e comissões.</p>
          <button onClick={() => handleOpenModal()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
            <Plus className="w-4 h-4" /> Adicionar Profissional
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(item => (
            <div key={item.id} className="glass-card p-5 group relative overflow-hidden">
               <div className="flex items-center gap-4 mb-4">
                 <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[rgb(var(--muted))] flex items-center justify-center border border-[rgb(var(--border))]">
                   {item.data.photoUrl ? (
                     <img src={item.data.photoUrl} alt={item.data.name} className="w-full h-full object-cover" />
                   ) : (
                     <User className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
                   )}
                 </div>
                 <div>
                   <h3 className="font-bold text-lg">{item.data.name}</h3>
                   <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${getStatusColor(item.data.status)}`}>
                     {item.data.status}
                   </span>
                 </div>
               </div>

               <div className="space-y-3">
                 <p className="text-xs font-semibold text-[rgb(var(--muted-foreground))] uppercase tracking-wide flex items-center gap-1.5">
                   <Scissors className="w-3 h-3" /> Especialidades
                 </p>
                 <div className="flex flex-wrap gap-1.5">
                   {item.data.specialities?.length > 0 ? item.data.specialities.map(spec => (
                     <span key={spec} className="text-[10px] px-2 py-1 rounded-lg bg-[rgb(var(--muted))] text-slate-300 border border-[rgb(var(--border))]/50">
                       {spec}
                     </span>
                   )) : <span className="text-[10px] text-slate-500 italic">Nenhuma especialidade...</span>}
                 </div>
               </div>

               <div className="absolute top-4 right-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button onClick={() => handleOpenModal(item)} className="p-2 text-[rgb(var(--muted-foreground))] hover:text-white bg-[rgb(var(--background))] rounded-xl border border-[rgb(var(--border))] transition-colors">
                   <Edit2 className="w-4 h-4" />
                 </button>
                 <button onClick={() => handleDelete(item.id)} className="p-2 text-[rgb(var(--muted-foreground))] hover:text-red-500 bg-[rgb(var(--background))] rounded-xl border border-[rgb(var(--border))] transition-colors">
                   <Trash2 className="w-4 h-4" />
                 </button>
               </div>
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-[rgb(var(--card))] border border-[rgb(var(--border))] rounded-2xl shadow-2xl z-50 p-6 flex flex-col max-h-[90vh]">
              
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Profissional' : 'Novo Profissional'}</h3>
              
              <div className="space-y-4 overflow-y-auto scrollbar-thin pr-1 pb-1">
                <div className="flex justify-center mb-2">
                  <div className="w-24 h-24 rounded-3xl bg-[rgb(var(--muted))] relative group/photo overflow-hidden border-2 border-dashed border-[rgb(var(--border))] flex items-center justify-center">
                    {formData.photoUrl ? (
                      <img src={formData.photoUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
                    )}
                    <input 
                      className="absolute inset-0 opacity-0 cursor-pointer" 
                      placeholder="URL da Foto"
                      value={formData.photoUrl}
                      onChange={e => setFormData({...formData, photoUrl: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Nome Completo</label>
                  <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Ex: Amanda Ferreira" />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Status</label>
                  <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                      <option value="ativo">Ativo - Disponível para Agendamento</option>
                      <option value="indisponivel">Indisponível (Bloqueado)</option>
                      <option value="ferias">Em Férias</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Especialidades</label>
                  <div className="flex gap-2">
                    <input value={specInput} onChange={e => setSpecInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAddSpec()}
                      className="flex-1 px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                      placeholder="Ex: Corte, Coloração..." />
                    <button onClick={handleAddSpec} className="px-4 py-2 bg-[rgb(var(--muted))] hover:bg-[rgb(var(--border))] rounded-xl transition-colors">
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {formData.specialities.map(spec => (
                      <span key={spec} className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[rgb(var(--muted))] text-xs font-medium border border-[rgb(var(--border))]">
                        {spec}
                        <button onClick={() => handleRemoveSpec(spec)} className="hover:text-red-500">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">URL da Foto do Profissional</label>
                  <input value={formData.photoUrl} onChange={e => setFormData({ ...formData, photoUrl: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-xs focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Cole o link da foto aqui..." />
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))] mt-4">
                <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                  Cancelar
                </button>
                <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">
                  Salvar Profissional
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
