import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, Users, Briefcase, Info, Hammer, Zap, Droplets, PaintBucket } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type EquipeMembro = {
  name: string;
  role: string;
  project: string;
  status: 'trabalhando' | 'disponivel' | 'afastado';
};

export function ConstrucaoEquipesPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { records, isLoading, addRecord, updateRecord, deleteRecord } = useSegmentData<EquipeMembro>('construcao', 'equipes', profile?.id);

  const [formData, setFormData] = useState<EquipeMembro>({
    name: '',
    role: 'Pedreiro',
    project: '',
    status: 'disponivel'
  });

  const filtered = records.filter(p => 
    p.data.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.data.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.data.project.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (record?: { id: string, data: EquipeMembro }) => {
    if (record) {
      setFormData(record.data);
      setEditingId(record.id);
    } else {
      setFormData({ name: '', role: 'Pedreiro', project: '', status: 'disponivel' });
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      toast.error('O nome do integrante é obrigatório.');
      return;
    }

    try {
      if (editingId) {
        await updateRecord({ id: editingId, newData: formData });
        toast.success('Membro da equipe atualizado!');
      } else {
        await addRecord(formData);
        toast.success('Novo membro inserido na equipe!');
      }
      setShowModal(false);
    } catch (error) {
      toast.error('Erro ao salvar integrante.');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja remover este integrante da equipe?')) {
      try {
        await deleteRecord(id);
        toast.success('Integrante removido.');
      } catch (error) {
        toast.error('Erro ao remover integrante.');
      }
    }
  };

  const rolesIcons = {
    'Pedreiro': <Hammer className="w-3.5 h-3.5" />,
    'Eletricista': <Zap className="w-3.5 h-3.5" />,
    'Encanador': <Droplets className="w-3.5 h-3.5" />,
    'Pintor': <PaintBucket className="w-3.5 h-3.5" />,
    'Mestre de Obras': <Info className="w-3.5 h-3.5" />,
    'Engenheiro': <Briefcase className="w-3.5 h-3.5" />,
    'Default': <Hammer className="w-3.5 h-3.5" />
  };

  const statusMap = {
    trabalhando: { label: 'Em Campo', color: 'bg-blue-500/10 text-blue-500' },
    disponivel: { label: 'Disponível', color: 'bg-emerald-500/10 text-emerald-500' },
    afastado: { label: 'Afastado', color: 'bg-red-500/10 text-red-500' }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Equipes</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Gerencie operários, funções e alocações por projeto</p>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Adicionar Membro
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar por nome, função ou obra..."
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
              <Users className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
            </div>
            <h3 className="text-lg font-medium mb-2">Equipe vazia</h3>
            <p className="text-[rgb(var(--muted-foreground))] mb-4">Cadastre os operários e técnicos para começar o controle de alocação.</p>
            <button onClick={() => handleOpenModal()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" /> Cadastrar Membro
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgb(var(--border))]">
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Nome do Integrante</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Especialidade / Cargo</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Status Atual</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Obra Designada</th>
                  <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 transition-colors">
                    <td className="py-3 px-2 font-bold text-slate-100">{item.data.name}</td>
                    <td className="py-3 px-2">
                       <div className="flex items-center gap-1.5 text-xs text-slate-300">
                         {rolesIcons[item.data.role as keyof typeof rolesIcons] || rolesIcons['Default']}
                         {item.data.role}
                       </div>
                    </td>
                    <td className="py-3 px-2">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${statusMap[item.data.status as keyof typeof statusMap]?.color}`}>
                        {statusMap[item.data.status as keyof typeof statusMap]?.label}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-xs">
                       {item.data.project ? (
                          <span className="text-[var(--accent-primary)] font-medium">🏗️ {item.data.project}</span>
                       ) : (
                          <span className="text-slate-500 italic">Disponível em Sede</span>
                       )}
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
              
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Membro da Equipe' : 'Cadastrar na Equipe'}</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Nome Completo</label>
                  <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Nome do operário ou técnico" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Especialidade Principal</label>
                    <select value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                        <option value="Mestre de Obras">Mestre de Obras</option>
                        <option value="Engenheiro">Engenheiro / Arquiteto</option>
                        <option value="Pedreiro">Pedreiro</option>
                        <option value="Servente">Servente de Pedreiro</option>
                        <option value="Eletricista">Eletricista</option>
                        <option value="Encanador">Encanador (Hidráulica)</option>
                        <option value="Pintor">Pintor</option>
                        <option value="Gesseiro">Gesseiro</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Situação de Trabalho</label>
                    <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                        <option value="trabalhando">🏗️ Alocado em Obra</option>
                        <option value="disponivel">✅ Disponível / Em Sede</option>
                        <option value="afastado">❌ Afastado (Férias/Atestado)</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Obra Alocada (Nome ou Cód)</label>
                  <input value={formData.project} onChange={e => setFormData({ ...formData, project: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Deixe vazio se estiver disponível" />
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))] mt-4">
                <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                  Cancelar
                </button>
                <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">
                  Salvar Integrante
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
