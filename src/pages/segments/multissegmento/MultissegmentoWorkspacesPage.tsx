import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, Layout, MapPin, Globe, CheckCircle2, MoreHorizontal, Settings, Building } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type Workspace = {
  name: string;
  address: string;
  active: boolean;
  type: 'matriz' | 'filial' | 'remoto';
};

export function MultissegmentoWorkspacesPage() {
  const { accentPrimary } = useThemeStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const { records, isLoading, addRecord, updateRecord, deleteRecord } = useSegmentData<Workspace>('multissegmento', 'workspaces', profile?.id);

  const [formData, setFormData] = useState<Workspace>({
    name: '',
    address: '',
    active: true,
    type: 'filial'
  });

  const filtered = records.filter(p => 
    p.data.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.data.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (record?: { id: string, data: Workspace }) => {
    if (record) {
      setFormData(record.data);
      setEditingId(record.id);
    } else {
      setFormData({ name: '', address: '', active: true, type: 'filial' });
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      toast.error('O nome do workspace é obrigatório.');
      return;
    }

    try {
      if (editingId) {
        await updateRecord({ id: editingId, newData: formData });
        toast.success('Workspace atualizado!');
      } else {
        await addRecord(formData);
        toast.success('Novo workspace (unidade) criado!');
      }
      setShowModal(false);
    } catch (error) {
      toast.error('Erro ao salvar workspace.');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Workspaces & Filiais</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Gerencie múltiplas unidades de negócio em um único dashboard unificado</p>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Nova Unidade
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar unidade por nome ou cidade..."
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
            <div className="w-16 h-16 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center mx-auto mb-4 border border-[rgb(var(--border))]">
              <Layout className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
            </div>
            <h3 className="text-lg font-medium mb-2">Unidade única</h3>
            <p className="text-[rgb(var(--muted-foreground))] mb-4">Você está operando com apenas um workspace. Deseja escalar para novas filiais?</p>
            <button onClick={() => handleOpenModal()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" /> Criar Filial
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(item => (
              <div key={item.id} className="glass-card p-5 group hover:border-[var(--accent-primary)] transition-all">
                 <div className="flex items-center justify-between mb-6">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${item.data.active ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-500/10 text-slate-500'}`}>
                       <Building className="w-6 h-6" />
                    </div>
                    <div className="flex gap-1.5">
                       <button onClick={() => handleOpenModal(item)} className="p-2 text-slate-400 hover:text-white bg-[rgb(var(--muted))] rounded-xl transition-colors">
                          <Settings className="w-4 h-4" />
                       </button>
                       <button onClick={async () => { if(confirm('Desativar este workspace?')) await deleteRecord(item.id); }} className="p-2 text-slate-400 hover:text-red-500 bg-red-500/10 rounded-xl transition-colors">
                          <Trash2 className="w-4 h-4" />
                       </button>
                    </div>
                 </div>

                 <div className="mb-6">
                    <div className="flex items-center gap-2 mb-1">
                       <h3 className="font-black text-lg text-slate-100">{item.data.name}</h3>
                       {item.data.type === 'matriz' && <span className="text-[9px] px-1.5 py-0.5 rounded bg-[var(--accent-primary)]/20 text-[var(--accent-primary)] font-black uppercase">Matriz</span>}
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5">
                       <MapPin className="w-3.5 h-3.5" />
                       {item.data.address || 'Localização não informada'}
                    </p>
                 </div>

                 <div className="flex items-center justify-between pt-4 border-t border-[rgb(var(--border))]/50">
                    <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
                       <Globe className="w-3.5 h-3.5 text-blue-500" />
                       {item.data.type}
                    </span>
                    <div className={`flex items-center gap-1.5 text-[10px] font-black uppercase ${item.data.active ? 'text-emerald-500' : 'text-slate-500'}`}>
                       <div className={`w-1.5 h-1.5 rounded-full ${item.data.active ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'}`} />
                       {item.data.active ? 'Atendimento Online' : 'Pausado'}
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
              
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Definições do Workspace' : 'Nova Unidade de Negócio'}</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Nome da Filial / Identificador</label>
                  <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Ex: Unidade Centro, Fluxio Matriz..." />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Endereço de Operação</label>
                  <input value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Cidade, UF ou Endereço Completo" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Tipo de Unidade</label>
                    <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                        <option value="matriz">🏢 Matriz</option>
                        <option value="filial">🏗️ Filial / Loja</option>
                        <option value="remoto">🌐 Digital / Remoto</option>
                    </select>
                  </div>
                  <div className="flex flex-col justify-center">
                    <label className="flex items-center gap-3 cursor-pointer select-none">
                       <input type="checkbox" checked={formData.active} onChange={e => setFormData({...formData, active: e.target.checked})} className="w-5 h-5 rounded border-[rgb(var(--border))] bg-[rgb(var(--background))] text-[var(--accent-primary)] focus:ring-[var(--accent-primary)]" />
                       <span className="text-xs font-bold text-slate-300">Unidade Ativa</span>
                    </label>
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))] mt-2">
                  <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                    Cancelar
                  </button>
                  <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">
                    Salvar Workspace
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
