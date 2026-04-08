import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, Handshake, Phone, Mail, Building2, Globe } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type Fornecedor = {
  companyName: string;
  category: string;
  contactName: string;
  phone: string;
  email: string;
  website: string;
};

export function VarejoFornecedoresPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setSearchModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { records, isLoading, addRecord, updateRecord, deleteRecord } = useSegmentData<Fornecedor>('varejo', 'fornecedores', profile?.id);

  const [formData, setFormData] = useState<Fornecedor>({
    companyName: '',
    category: 'Geral',
    contactName: '',
    phone: '',
    email: '',
    website: ''
  });

  const filtered = records.filter(p => 
    p.data.companyName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.data.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.data.contactName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (record?: { id: string, data: Fornecedor }) => {
    if (record) {
      setFormData(record.data);
      setEditingId(record.id);
    } else {
      setFormData({ companyName: '', category: 'Geral', contactName: '', phone: '', email: '', website: '' });
      setEditingId(null);
    }
    setSearchModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.companyName) {
      toast.error('O nome da empresa é obrigatório.');
      return;
    }

    try {
      if (editingId) {
        await updateRecord({ id: editingId, newData: formData });
        toast.success('Fornecedor atualizado!');
      } else {
        await addRecord(formData);
        toast.success('Fornecedor cadastrado com sucesso!');
      }
      setSearchModal(false);
    } catch (error) {
      toast.error('Erro ao salvar fornecedor.');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Base de Fornecedores</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Gerencie seus parceiros comerciais e canais de suprimentos</p>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Novo Fornecedor
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar por empresa, nome ou categoria..."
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
              <Handshake className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
            </div>
            <h3 className="text-lg font-medium mb-2">Sem fornecedores registrados</h3>
            <p className="text-[rgb(var(--muted-foreground))] mb-4">Mantenha os contatos de quem fornece seus produtos sempre à mão.</p>
            <button onClick={() => handleOpenModal()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" /> Cadastrar Fornecedor
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(item => (
              <div key={item.id} className="glass-card p-5 group flex flex-col hover:border-[var(--accent-primary)] transition-all">
                 <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-xl bg-[rgb(var(--muted))] flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-[var(--accent-primary)]" />
                       </div>
                       <div>
                          <h3 className="font-bold text-slate-100">{item.data.companyName}</h3>
                          <span className="text-[10px] uppercase font-black text-slate-500 tracking-widest">{item.data.category}</span>
                       </div>
                    </div>
                 </div>

                 <div className="space-y-3 flex-1">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                       <Phone className="w-3.5 h-3.5" />
                       {item.data.phone || 'S/ Telefone'}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                       <Mail className="w-3.5 h-3.5" />
                       {item.data.email || 'S/ E-mail'}
                    </div>
                    {item.data.website && (
                       <div className="flex items-center gap-2 text-xs text-[var(--accent-primary)] font-medium">
                          <Globe className="w-3.5 h-3.5" />
                          <a href={item.data.website} target="_blank" rel="noreferrer" className="hover:underline">{item.data.website.replace('https://', '')}</a>
                       </div>
                    )}
                 </div>

                 <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-[rgb(var(--border))]/30">
                    <button onClick={() => handleOpenModal(item)} className="p-2 text-slate-400 hover:text-white bg-[rgb(var(--muted))] rounded-lg transition-colors">
                       <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={async () => { if(confirm('Remover fornecedor?')) await deleteRecord(item.id); }} className="p-2 text-slate-400 hover:text-red-500 bg-red-500/10 rounded-lg transition-colors">
                       <Trash2 className="w-4 h-4" />
                    </button>
                 </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSearchModal(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-[rgb(var(--card))] border border-[rgb(var(--border))] rounded-2xl shadow-2xl z-50 p-6">
              
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Fornecedor' : 'Novo Parceiro Fornecedor'}</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Nome da Empresa</label>
                  <input value={formData.companyName} onChange={e => setFormData({ ...formData, companyName: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Ex: Atacadão Global LTDA" />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Categoria de Fornecimento</label>
                  <input value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Ex: Vestuário, Eletrônicos, Alimentos..." />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Telefone / WhatsApp</label>
                    <input value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Pessoa de Contato</label>
                    <input value={formData.contactName} onChange={e => setFormData({ ...formData, contactName: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                  </div>
                </div>

                <div>
                   <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">E-mail Comercial</label>
                   <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                </div>

                <div>
                   <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Site / catálogo (URL)</label>
                   <input value={formData.website} onChange={e => setFormData({ ...formData, website: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-xs focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                </div>

                <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))] mt-2">
                  <button onClick={() => setSearchModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                    Cancelar
                  </button>
                  <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">
                    Salvar Fornecedor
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
