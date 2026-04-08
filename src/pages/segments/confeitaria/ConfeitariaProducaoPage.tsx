import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, Clock, DollarSign, ChefHat } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { formatCurrency } from '@/lib/utils';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type Ingredient = {
  item: string;
  quantity: string;
};

type Recipe = {
  name: string;
  ingredients: Ingredient[];
  estimatedCost: number;
  prepTimeMinutes: number;
};

export function ConfeitariaProducaoPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { records, isLoading, addRecord, updateRecord, deleteRecord } = useSegmentData<Recipe>('confeitaria', 'producao', profile?.id);

  const [formData, setFormData] = useState<Recipe>({
    name: '',
    ingredients: [{ item: '', quantity: '' }],
    estimatedCost: 0,
    prepTimeMinutes: 30
  });

  const filtered = records.filter(p => p.data.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleOpenModal = (record?: { id: string, data: Recipe }) => {
    if (record) {
      setFormData(record.data);
      setEditingId(record.id);
    } else {
      setFormData({ name: '', ingredients: [{ item: '', quantity: '' }], estimatedCost: 0, prepTimeMinutes: 30 });
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleAddIngredient = () => {
    setFormData({ ...formData, ingredients: [...formData.ingredients, { item: '', quantity: '' }] });
  };

  const handleIngredientChange = (index: number, field: keyof Ingredient, value: string) => {
    const newIngredients = [...formData.ingredients];
    newIngredients[index][field] = value;
    setFormData({ ...formData, ingredients: newIngredients });
  };

  const handleRemoveIngredient = (index: number) => {
    const newIngredients = formData.ingredients.filter((_, i) => i !== index);
    setFormData({ ...formData, ingredients: newIngredients });
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      toast.error('Preencha o nome da receita.');
      return;
    }

    const validIngredients = formData.ingredients.filter(ing => ing.item && ing.quantity);
    if (validIngredients.length === 0) {
      toast.error('Adicione pelo menos um ingrediente válido.');
      return;
    }

    const payloadToSave = { ...formData, ingredients: validIngredients };

    try {
      if (editingId) {
        await updateRecord({ id: editingId, newData: payloadToSave });
        toast.success('Receita atualizada com sucesso!');
      } else {
        await addRecord(payloadToSave);
        toast.success('Nova receita salva na ficha técnica!');
      }
      setShowModal(false);
    } catch (error) {
      toast.error('Erro ao salvar receita.');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta receita da ficha técnica?')) {
      try {
        await deleteRecord(id);
        toast.success('Receita excluída do sistema.');
      } catch (error) {
        toast.error('Erro ao excluir receita.');
      }
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Produção e Receitas</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Fichas técnicas, ingredientes e cálculo de custos</p>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Nova Receita
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar receita..."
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
              <ChefHat className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
            </div>
            <h3 className="text-lg font-medium mb-2">Fichas técnicas vazias</h3>
            <p className="text-[rgb(var(--muted-foreground))] mb-4">Mantenha o padrão de produção e custos cadastrando suas receitas aqui.</p>
            <button onClick={() => handleOpenModal()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" /> Nova Receita
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map(item => (
              <div key={item.id} className="glass-card p-5 border border-[rgb(var(--border))]/30 flex flex-col h-full hover:border-[var(--accent-primary)]/50 transition-colors group">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-lg">{item.data.name}</h3>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleOpenModal(item)} className="p-1.5 text-[rgb(var(--muted-foreground))] hover:text-white bg-[rgb(var(--background))] rounded-lg">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="p-1.5 text-[rgb(var(--muted-foreground))] hover:text-red-500 bg-[rgb(var(--background))] rounded-lg">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex gap-3 mb-4 text-sm">
                  <div className="flex items-center gap-1.5 text-[rgb(var(--muted-foreground))] bg-[rgb(var(--muted))] px-2.5 py-1 rounded-lg">
                    <DollarSign className="w-4 h-4" /> <span className="font-semibold text-white">{formatCurrency(item.data.estimatedCost)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[rgb(var(--muted-foreground))] bg-[rgb(var(--muted))] px-2.5 py-1 rounded-lg">
                    <Clock className="w-4 h-4" /> <span>{item.data.prepTimeMinutes} min</span>
                  </div>
                </div>

                <div className="mt-auto">
                  <p className="text-xs font-semibold text-[rgb(var(--muted-foreground))] mb-2 uppercase tracking-wide">Ingredientes ({item.data.ingredients?.length})</p>
                  <ul className="space-y-1.5 max-h-[140px] overflow-y-auto scrollbar-thin pr-2">
                    {item.data.ingredients?.map((ing, i) => (
                      <li key={i} className="flex justify-between items-center text-sm py-1 border-b border-[rgb(var(--border))]/30 last:border-0 text-slate-300">
                        <span>{ing.item}</span>
                        <span className="text-[rgb(var(--muted-foreground))] text-xs bg-[rgb(var(--muted))] px-2 py-0.5 rounded">{ing.quantity}</span>
                      </li>
                    ))}
                  </ul>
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
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-[rgb(var(--card))] border border-[rgb(var(--border))] rounded-2xl shadow-2xl z-50 p-6 flex flex-col max-h-[90vh]">
              
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Ficha Técnica' : 'Nova Ficha Técnica'}</h3>
              
              <div className="space-y-4 overflow-y-auto scrollbar-thin flex-1 pr-2 pb-2">
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Nome da Receita</label>
                  <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Ex: Massa de Cupcake Red Velvet" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Custo Estimado Ingredientes (R$)</label>
                    <input type="number" step="0.01" value={formData.estimatedCost} onChange={e => setFormData({ ...formData, estimatedCost: parseFloat(e.target.value) || 0 })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] text-slate-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Tempo de Preparo (Minutos)</label>
                    <input type="number" step="5" value={formData.prepTimeMinutes} onChange={e => setFormData({ ...formData, prepTimeMinutes: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                  </div>
                </div>

                <div className="border border-[rgb(var(--border))] rounded-xl p-4 bg-[rgb(var(--background))]/50">
                   <div className="flex items-center justify-between mb-3">
                     <label className="block text-sm font-medium text-slate-200">Ingredientes da Receita</label>
                     <button onClick={handleAddIngredient} className="text-xs text-[var(--accent-primary)] hover:underline flex items-center gap-1">
                       <Plus className="w-3 h-3"/> Múltiplos
                     </button>
                   </div>
                   
                   <div className="space-y-2">
                     {formData.ingredients.map((ing, i) => (
                       <div key={i} className="flex gap-2 items-center">
                          <input 
                            value={ing.item} onChange={e => handleIngredientChange(i, 'item', e.target.value)}
                            placeholder="Qual o ingrediente?" 
                            className="flex-1 px-3 py-2 rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]" 
                          />
                          <input 
                            value={ing.quantity} onChange={e => handleIngredientChange(i, 'quantity', e.target.value)}
                            placeholder="Qtd (ex: 200g, 2 unid)" 
                            className="w-32 px-3 py-2 rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]" 
                          />
                          {formData.ingredients.length > 1 && (
                            <button onClick={() => handleRemoveIngredient(i)} className="p-2 text-[rgb(var(--muted-foreground))] hover:text-red-500 rounded-lg">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                       </div>
                     ))}
                   </div>
                   <button onClick={handleAddIngredient} className="mt-3 w-full py-2 border border-dashed border-[rgb(var(--border))] hover:border-[var(--accent-primary)] text-[rgb(var(--muted-foreground))] hover:text-[var(--accent-primary)] rounded-lg text-xs font-medium transition-colors">
                     + Adicionar Ingrediente ou Etapa
                   </button>
                </div>

              </div>
              
              <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))] mt-2">
                <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                  Cancelar
                </button>
                <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">
                  Salvar Ficha Técnica
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
