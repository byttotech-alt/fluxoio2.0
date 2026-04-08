import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, ShieldAlert, ShieldCheck, User, Search, Edit2, Trash2, Plus, Mail, Lock } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type Permissao = {
  userEmail: string;
  role: 'admin' | 'gerente' | 'operacional' | 'financeiro';
  allowedSegments: string[];
  active: boolean;
};

const AVAILABLE_SEGMENTS = [
  'confeitaria', 'clinica', 'beleza', 'construcao', 'varejo', 'educacao', 'empresarial'
];

export function MultissegmentoPermissoesPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { records, isLoading, addRecord, updateRecord, deleteRecord } = useSegmentData<Permissao>('multissegmento', 'permissoes', profile?.id);

  const [formData, setFormData] = useState<Permissao>({
    userEmail: '',
    role: 'operacional',
    allowedSegments: [],
    active: true
  });

  const filtered = records.filter(p => 
    p.data.userEmail.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (record?: { id: string, data: Permissao }) => {
    if (record) {
      setFormData(record.data);
      setEditingId(record.id);
    } else {
      setFormData({ userEmail: '', role: 'operacional', allowedSegments: [], active: true });
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleToggleSegment = (segment: string) => {
    setFormData(prev => ({
      ...prev,
      allowedSegments: prev.allowedSegments.includes(segment)
        ? prev.allowedSegments.filter(s => s !== segment)
        : [...prev.allowedSegments, segment]
    }));
  };

  const handleSubmit = async () => {
    if (!formData.userEmail) {
      toast.error('Informe o e-mail do usuário.');
      return;
    }

    try {
      if (editingId) {
        await updateRecord({ id: editingId, newData: formData });
        toast.success('Permissões de acesso atualizadas!');
      } else {
        await addRecord(formData);
        toast.success('Convite de acesso enviado ao usuário!');
      }
      setShowModal(false);
    } catch (error) {
      toast.error('Erro ao salvar permissões.');
    }
  };

  const roleConfig = {
    admin: { label: 'Administrador', icon: <ShieldCheck className="w-3.5 h-3.5" />, color: 'text-purple-500 bg-purple-500/10 border-purple-500/20' },
    gerente: { label: 'Gerente', icon: <Shield className="w-3.5 h-3.5" />, color: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
    operacional: { label: 'Operacional', icon: <User className="w-3.5 h-3.5" />, color: 'text-slate-400 bg-slate-500/10 border-slate-500/20' },
    financeiro: { label: 'Financeiro', icon: <ShieldAlert className="w-3.5 h-3.5" />, color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Time & Permissões</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Controle quem pode acessar cada módulo e o nível de autoridade</p>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Convidar Usuário
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar por e-mail do usuário..."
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
              <Lock className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
            </div>
            <h3 className="text-lg font-medium mb-2">Acesso restrito a você</h3>
            <p className="text-[rgb(var(--muted-foreground))] mb-4">Você ainda não tem outros usuários colaborando neste workspace.</p>
            <button onClick={() => handleOpenModal()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" /> Convidar Primeiro Usuário
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgb(var(--border))]">
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Usuário (E-mail)</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Perfil de Acesso</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Módulos Liberados</th>
                  <th className="text-center py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Status</th>
                  <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 transition-colors">
                    <td className="py-3 px-2">
                       <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center">
                             <Mail className="w-4 h-4 text-slate-500" />
                          </div>
                          <span className="font-bold text-slate-100">{item.data.userEmail}</span>
                       </div>
                    </td>
                    <td className="py-3 px-2">
                       <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider border ${roleConfig[item.data.role].color}`}>
                          {roleConfig[item.data.role].icon}
                          {roleConfig[item.data.role].label}
                       </span>
                    </td>
                    <td className="py-3 px-2">
                       <div className="flex flex-wrap gap-1">
                          {item.data.allowedSegments?.length > 0 ? (
                            item.data.allowedSegments.map(seg => (
                               <span key={seg} className="text-[10px] px-1.5 py-0.5 rounded bg-[rgb(var(--muted))] text-slate-300 border border-[rgb(var(--border))] capitalize">
                                  {seg === 'multissegmento' ? 'Geral' : seg}
                               </span>
                            ))
                          ) : (
                             <span className="text-[10px] text-red-500 italic font-bold">Bloqueado</span>
                          )}
                       </div>
                    </td>
                    <td className="py-3 px-2 text-center text-[10px] font-black uppercase">
                       <span className={item.data.active ? 'text-emerald-500' : 'text-red-500'}>{item.data.active ? 'Ativo' : 'Suspenso'}</span>
                    </td>
                    <td className="py-3 px-2 text-right">
                       <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenModal(item)} className="p-1.5 text-slate-400 hover:text-white bg-[rgb(var(--muted))] rounded-lg transition-colors">
                           <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={async () => { if(confirm('Revogar todos os acessos deste usuário?')) await deleteRecord(item.id); }} className="p-1.5 text-slate-400 hover:text-red-500 bg-red-500/10 rounded-lg transition-colors">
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
              
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Perfil de Acesso' : 'Convidar Novo Integrante'}</h3>
              
              <div className="space-y-4 overflow-y-auto scrollbar-thin pr-1 pb-1">
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">E-mail do Usuário</label>
                  <input value={formData.userEmail} onChange={e => setFormData({ ...formData, userEmail: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="email@servidor.com" />
                </div>
                
                <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Perfil de Autoridade</label>
                    <select value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value as any })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                        <option value="admin">Administrador (Full Access)</option>
                        <option value="gerente">Gerente (Gestão Modular)</option>
                        <option value="operacional">Operacional (Lançamentos)</option>
                        <option value="financeiro">Financeiro (Apenas Fatur)</option>
                    </select>
                </div>

                <div>
                   <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-2">Módulos Autorizados</label>
                   <div className="grid grid-cols-2 gap-2">
                      {AVAILABLE_SEGMENTS.map(seg => (
                         <button 
                           key={seg} 
                           onClick={() => handleToggleSegment(seg)}
                           className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-[10px] font-bold uppercase transition-all ${formData.allowedSegments.includes(seg) ? 'bg-[var(--accent-primary)]/10 border-[var(--accent-primary)] text-[var(--accent-primary)]' : 'bg-[rgb(var(--background))] border-[rgb(var(--border))] text-slate-500'}`}
                         >
                            <div className={`w-1.5 h-1.5 rounded-full ${formData.allowedSegments.includes(seg) ? 'bg-[var(--accent-primary)]' : 'bg-slate-700'}`} />
                            {seg}
                         </button>
                      ))}
                   </div>
                </div>

                <div className="pt-2">
                   <label className="flex items-center gap-3 cursor-pointer select-none">
                      <input type="checkbox" checked={formData.active} onChange={e => setFormData({...formData, active: e.target.checked})} className="w-5 h-5 rounded border-[rgb(var(--border))] bg-[rgb(var(--background))] text-[var(--accent-primary)] focus:ring-[var(--accent-primary)]" />
                      <span className="text-xs font-bold text-slate-300">Acesso Habilitado</span>
                   </label>
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))] mt-4">
                <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                  Cancelar
                </button>
                <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">
                  Salvar Permissões
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
