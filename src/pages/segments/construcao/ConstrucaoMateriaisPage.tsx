import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, Boxes, ShoppingCart, Truck, AlertTriangle, CheckCircle } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type Material = {
  name: string;
  quantity: number;
  unit: string;
  supplier: string;
  status: 'disponivel' | 'baixo' | 'faltando' | 'pedido_feito';
};

export function ConstrucaoMateriaisPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { records, isLoading, addRecord, updateRecord, deleteRecord } = useSegmentData<Material>('construcao', 'materiais', profile?.id);

  const [formData, setFormData] = useState<Material>({
    name: '',
    quantity: 0,
    unit: 'un',
    supplier: '',
    status: 'disponivel'
  });

  const filtered = records.filter(p => 
    p.data.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.data.supplier.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (record?: { id: string, data: Material }) => {
    if (record) {
      setFormData(record.data);
      setEditingId(record.id);
    } else {
      setFormData({ name: '', quantity: 0, unit: 'un', supplier: '', status: 'disponivel' });
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      toast.error('Preencha o nome do material.');
      return;
    }

    try {
      if (editingId) {
        await updateRecord({ id: editingId, newData: formData });
        toast.success('Material atualizado!');
      } else {
        await addRecord(formData);
        toast.success('Material adicionado ao estoque de obra!');
      }
      setShowModal(false);
    } catch (error) {
      toast.error('Erro ao salvar material.');
    }
  };

  const statusMap = {
    disponivel: { label: 'Disponível', color: 'bg-emerald-500/10 text-emerald-500', icon: <CheckCircle className="w-3 h-3" /> },
    baixo: { label: 'Estoque Baixo', color: 'bg-amber-500/10 text-amber-500', icon: <AlertTriangle className="w-3 h-3" /> },
    faltando: { label: 'Faltando', color: 'bg-red-500/10 text-red-500', icon: <AlertTriangle className="w-3 h-3" /> },
    pedido_feito: { label: 'Pedido Realizado', color: 'bg-blue-500/10 text-blue-500', icon: <Truck className="w-3 h-3" /> }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Estoque de Materiais</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Controle materiais no canteiro e pedidos de compra</p>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Novo Material
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar material ou fornecedor..."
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
              <Boxes className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
            </div>
            <h3 className="text-lg font-medium mb-2">Sem materiais</h3>
            <p className="text-[rgb(var(--muted-foreground))] mb-4">Seu estoque no canteiro está vazio. Registre os produtos que chegam.</p>
            <button onClick={() => handleOpenModal()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" /> Adicionar Material
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgb(var(--border))]">
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Material / Insumo</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Qtd em Obra</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Fornecedor</th>
                  <th className="text-center py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Situação</th>
                  <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 transition-colors">
                    <td className="py-3 px-2 font-bold text-slate-100">{item.data.name}</td>
                    <td className="py-3 px-2 font-black text-slate-100">{item.data.quantity} <span className="text-xs text-slate-400 font-medium lowercase">{item.data.unit}</span></td>
                    <td className="py-3 px-2 text-slate-300 font-medium">
                       <div className="flex items-center gap-1.5 truncate max-w-[150px]">
                          <Truck className="w-3.5 h-3.5" />
                          {item.data.supplier || 'N/A'}
                       </div>
                    </td>
                    <td className="py-3 px-2 text-center">
                       <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${statusMap[item.data.status].color}`}>
                         {statusMap[item.data.status].icon}
                         {statusMap[item.data.status].label}
                       </span>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenModal(item)} className="p-1.5 text-[rgb(var(--muted-foreground))] hover:text-white hover:bg-[rgb(var(--muted))] rounded-lg transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={async () => { if(confirm('Excluir este item de estoque?')) await deleteRecord(item.id); }} 
                          className="p-1.5 text-[rgb(var(--muted-foreground))] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                        >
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
              
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Atualizar Estoque' : 'Novo Material'}</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Nome do Material/Ferramenta</label>
                  <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Ex: Cimento CP-II 50kg, Areia Lavada..." />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Quantidade em Obra</label>
                    <input type="number" value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: parseFloat(e.target.value) || 0 })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Unidade</label>
                    <select value={formData.unit} onChange={e => setFormData({ ...formData, unit: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                        <option value="un">Unidade (un)</option>
                        <option value="kg">Quilo (kg)</option>
                        <option value="m3">Metro Cúbico (m³)</option>
                        <option value="m2">Metro Quadrado (m²)</option>
                        <option value="l">Litro (l)</option>
                        <option value="saco">Saco</option>
                    </select>
                  </div>
                </div>

                <div>
                   <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Fornecedor Principal</label>
                   <input value={formData.supplier} onChange={e => setFormData({ ...formData, supplier: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                      placeholder="Ex: Material de Construção São José" />
                </div>

                <div>
                   <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Status de Disponibilidade</label>
                   <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                       <option value="disponivel">✅ Disponível para uso</option>
                       <option value="baixo">⚠️ Estoque Baixo</option>
                       <option value="faltando">🚨 Faltando na obra</option>
                       <option value="pedido_feito">🛒 Pedido de Compra feito</option>
                   </select>
                </div>

                <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))]">
                  <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                    Cancelar
                  </button>
                  <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">
                    Salvar Material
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
