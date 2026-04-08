import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, GraduationCap, Users, Clock, BookOpen, CheckCircle2, XCircle } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type Turma = {
  name: string;
  shift: 'manha' | 'tarde' | 'noite' | 'integral';
  capacity: number;
  studentsCount: number;
  status: 'ativa' | 'encerrada';
};

export function EducacaoTurmasPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { records, isLoading, addRecord, updateRecord, deleteRecord } = useSegmentData<Turma>('educacao', 'turmas', profile?.id);

  const [formData, setFormData] = useState<Turma>({
    name: '',
    shift: 'manha',
    capacity: 30,
    studentsCount: 0,
    status: 'ativa'
  });

  const filtered = records.filter(p => 
    p.data.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (record?: { id: string, data: Turma }) => {
    if (record) {
      setFormData(record.data);
      setEditingId(record.id);
    } else {
      setFormData({ name: '', shift: 'manha', capacity: 30, studentsCount: 0, status: 'ativa' });
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      toast.error('O nome da turma é obrigatório.');
      return;
    }

    try {
      if (editingId) {
        await updateRecord({ id: editingId, newData: formData });
        toast.success('Informações da turma atualizadas!');
      } else {
        await addRecord(formData);
        toast.success('Nova turma criada com sucesso!');
      }
      setShowModal(false);
    } catch (error) {
      toast.error('Erro ao salvar turma.');
    }
  };

  const shiftLabel = {
    manha: '🌅 Manhã',
    tarde: '☀️ Tarde',
    noite: '🌙 Noite',
    integral: '🏫 Integral'
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Turmas</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Organize grupos de alunos e horários por período</p>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Criar Turma
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar pelo nome da turma..."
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
              <GraduationCap className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
            </div>
            <h3 className="text-lg font-medium mb-2">Nenhuma turma cadastrada</h3>
            <p className="text-[rgb(var(--muted-foreground))] mb-4">Inicie o registro das suas turmas para gerenciar alunos e notas.</p>
            <button onClick={() => handleOpenModal()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" /> Criar Minha Primeira Turma
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(item => (
              <div key={item.id} className="glass-card p-5 group hover:border-[var(--accent-primary)] transition-all">
                 <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg text-slate-100">{item.data.name}</h3>
                    <div className="flex gap-2">
                      <button onClick={() => handleOpenModal(item)} className="p-1.5 text-slate-400 hover:text-white bg-[rgb(var(--muted))] rounded-lg transition-colors">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={async () => { if(confirm('Remover turma?')) await deleteRecord(item.id); }} className="p-1.5 text-slate-400 hover:text-red-500 bg-red-500/10 rounded-lg transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs font-medium">
                       <span className="flex items-center gap-1.5 text-slate-400">
                          <Clock className="w-3.5 h-3.5" /> 
                          {shiftLabel[item.data.shift]}
                       </span>
                       <span className={`flex items-center gap-1.5 ${item.data.status === 'ativa' ? 'text-emerald-500' : 'text-slate-500'}`}>
                          {item.data.status === 'ativa' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                          {item.data.status.toUpperCase()}
                       </span>
                    </div>

                    <div className="space-y-1.5">
                       <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                          <span>Ocupação Alunos</span>
                          <span>{Math.round((item.data.studentsCount / item.data.capacity) * 100)}%</span>
                       </div>
                       <div className="h-1.5 w-full bg-[rgb(var(--muted))] rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, (item.data.studentsCount / item.data.capacity) * 100)}%` }}
                            className="h-full accent-gradient"
                          />
                       </div>
                       <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {item.data.studentsCount} matriculados</span>
                          <span>Capacidade: {item.data.capacity}</span>
                       </div>
                    </div>
                 </div>

                 <button className="mt-5 w-full py-2 bg-[rgb(var(--muted))]/50 hover:bg-[var(--accent-primary)] text-slate-300 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2">
                    <BookOpen className="w-3.5 h-3.5" /> Ver Diário de Classe
                 </button>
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
              
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Detalhes da Turma' : 'Cadastrar Nova Turma'}</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Nome / Identificação da Turma</label>
                  <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Ex: 9º Ano B - 2026" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Período / Turno</label>
                    <select value={formData.shift} onChange={e => setFormData({ ...formData, shift: e.target.value as any })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                        <option value="manha">🌅 Manhã</option>
                        <option value="tarde">☀️ Tarde</option>
                        <option value="noite">🌙 Noite</option>
                        <option value="integral">🏫 Integral</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Status</label>
                    <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                        <option value="ativa">Ativa</option>
                        <option value="encerrada">Encerrada</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Capacidade Máxima</label>
                    <input type="number" value={formData.capacity} onChange={e => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Alunos Atuais</label>
                    <input type="number" value={formData.studentsCount} onChange={e => setFormData({ ...formData, studentsCount: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))] mt-2">
                  <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                    Cancelar
                  </button>
                  <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">
                    Salvar Turma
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
