import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, UsersRound, Building2, Briefcase, Calendar, MoreHorizontal, UserCheck, UserX, UserPlus } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type Colaborador = {
  name: string;
  role: string;
  department: string;
  status: 'ativo' | 'afastado' | 'desligado';
  hireDate: string;
  email: string;
};

type Departamento = {
  name: string;
};

export function EmpresarialColaboradoresPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { records: colaboradores, isLoading, addRecord, updateRecord, deleteRecord } = useSegmentData<Colaborador>('empresarial', 'colaboradores', profile?.id);
  const { records: departamentos } = useSegmentData<Departamento>('empresarial', 'departamentos', profile?.id);

  const [formData, setFormData] = useState<Colaborador>({
    name: '',
    role: '',
    department: '',
    status: 'ativo',
    hireDate: new Date().toISOString().split('T')[0],
    email: ''
  });

  const filtered = colaboradores.filter(p => 
    p.data.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.data.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.data.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (record?: { id: string, data: Colaborador }) => {
    if (record) {
      setFormData(record.data);
      setEditingId(record.id);
    } else {
      setFormData({ name: '', role: '', department: '', status: 'ativo', hireDate: new Date().toISOString().split('T')[0], email: '' });
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.role) {
      toast.error('Preencha o nome e o cargo do colaborador.');
      return;
    }

    try {
      if (editingId) {
        await updateRecord({ id: editingId, newData: formData });
        toast.success('Ficha do colaborador atualizada!');
      } else {
        await addRecord(formData);
        toast.success('Novo colaborador cadastrado!');
      }
      setShowModal(false);
    } catch (error) {
      toast.error('Erro ao salvar colaborador.');
    }
  };

  const statusMap = {
    ativo: { label: 'Ativo', color: 'bg-emerald-500/10 text-emerald-500', icon: <UserCheck className="w-3 h-3" /> },
    afastado: { label: 'Afastado', color: 'bg-amber-500/10 text-amber-500', icon: <MoreHorizontal className="w-3 h-3" /> },
    desligado: { label: 'Desligado', color: 'bg-red-500/10 text-red-500', icon: <UserX className="w-3 h-3" /> }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Quadro de Colaboradores</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Gestão de talentos, cargos e histórico profissional</p>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Novo Colaborador
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar por nome, cargo ou departamento..."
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
              <UsersRound className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
            </div>
            <h3 className="text-lg font-medium mb-2">Nenhum colaborador encontrado</h3>
            <p className="text-[rgb(var(--muted-foreground))] mb-4">Inicie o registro do seu time para gerenciar departamentos.</p>
            <button onClick={() => handleOpenModal()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" /> Cadastrar Colaborador
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgb(var(--border))]">
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Colaborador</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Cargo</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Departamento</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Admissão</th>
                  <th className="text-center py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Status</th>
                  <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 transition-colors">
                    <td className="py-3 px-2">
                       <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center font-bold text-slate-400">
                             {item.data.name.charAt(0)}
                          </div>
                          <div>
                             <p className="font-bold text-slate-100">{item.data.name}</p>
                             <p className="text-[10px] text-slate-500">{item.data.email}</p>
                          </div>
                       </div>
                    </td>
                    <td className="py-3 px-2">
                       <div className="flex items-center gap-1.5 text-xs text-slate-300">
                          <Briefcase className="w-3.5 h-3.5" />
                          {item.data.role}
                       </div>
                    </td>
                    <td className="py-3 px-2">
                       <div className="flex items-center gap-1.5 text-xs text-slate-300">
                          <Building2 className="w-3.5 h-3.5" />
                          {item.data.department || 'Geral'}
                       </div>
                    </td>
                    <td className="py-3 px-2">
                       <div className="flex items-center gap-1.5 text-xs text-slate-400">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(item.data.hireDate).toLocaleDateString('pt-BR')}
                       </div>
                    </td>
                    <td className="py-3 px-2 text-center">
                       <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider ${statusMap[item.data.status].color}`}>
                          {statusMap[item.data.status].icon}
                          {statusMap[item.data.status].label}
                       </span>
                    </td>
                    <td className="py-3 px-2 text-right">
                       <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenModal(item)} className="p-1.5 text-slate-400 hover:text-white bg-[rgb(var(--muted))] rounded-lg transition-colors">
                           <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={async () => { if(confirm('Remover registro deste colaborador?')) await deleteRecord(item.id); }} className="p-1.5 text-slate-400 hover:text-red-500 bg-red-500/10 rounded-lg transition-colors">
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
              
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Perfil' : 'Contratar Colaborador'}</h3>
              
              <div className="space-y-4 overflow-y-auto scrollbar-thin pr-1 pb-1">
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Nome Completo</label>
                  <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Nome do integrante do time" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Cargo</label>
                    <input value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                      placeholder="Ex: Analista Financeiro" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Status</label>
                    <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                        <option value="ativo">✅ Ativo</option>
                        <option value="afastado">⏳ Afastado</option>
                        <option value="desligado">❌ Desligado</option>
                    </select>
                  </div>
                </div>

                <div>
                   <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Departamento Alocado</label>
                   <select 
                     value={formData.department} 
                     onChange={e => setFormData({ ...formData, department: e.target.value })}
                     className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                   >
                     <option value="">Selecione a área...</option>
                     {departamentos.map(d => (
                       <option key={d.id} value={d.data.name}>{d.data.name}</option>
                     ))}
                   </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Data de Admissão</label>
                      <input type="date" value={formData.hireDate} onChange={e => setFormData({ ...formData, hireDate: e.target.value })}
                         className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                   </div>
                   <div>
                      <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">E-mail Corporativo</label>
                      <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
                         className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                   </div>
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))] mt-4">
                <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                  Cancelar
                </button>
                <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">
                  Salvar Perfil
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
