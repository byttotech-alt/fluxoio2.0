import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Package, AlertTriangle, ArrowUpDown, BarChart3, Upload, Download, Trash2, X, Hash, DollarSign, Tag, Layers, QrCode } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useInventory } from '@/hooks/useInventory';
import { useThemeStore } from '@/store';
import { formatCurrency } from '@/lib/utils';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

export default function InventoryPage() {
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const { products, isLoading, addProduct, deleteProduct } = useInventory(profile?.id);
  const { accentPrimary } = useThemeStore();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string; name: string }>({
    isOpen: false, id: '', name: ''
  });

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    barcode: '',
    category: 'Cosméticos',
    price: '',
    cost: '',
    stock_qty: '',
    min_stock: '5',
    unit: 'un'
  });

  const filtered = products.filter((p: any) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.sku || '').toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const criticalCount = products.filter((p: any) => (p.stock_qty || 0) <= (p.min_stock || 0)).length;
  const totalValue = products.reduce((a: number, p: any) => a + (p.price || 0) * (p.stock_qty || 0), 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addProduct.mutate({
      ...formData,
      price: Number(formData.price),
      cost: Number(formData.cost),
      stock_qty: Number(formData.stock_qty),
      min_stock: Number(formData.min_stock)
    }, {
      onSuccess: () => {
        setShowModal(false);
        setFormData({
          name: '', sku: '', barcode: '', category: 'Cosméticos',
          price: '', cost: '', stock_qty: '', min_stock: '5', unit: 'un'
        });
      }
    });
  };

  const confirmDelete = () => {
    if (deleteConfirm.id) {
      deleteProduct.mutate(deleteConfirm.id, {
        onSuccess: () => {
          setDeleteConfirm({ isOpen: false, id: '', name: '' });
        }
      });
    }
  };

  const handleExportXLSX = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Estoque');

    worksheet.columns = [
      { header: 'Produto', key: 'name', width: 30 },
      { header: 'SKU', key: 'sku', width: 15 },
      { header: 'Código de Barras', key: 'barcode', width: 20 },
      { header: 'Categoria', key: 'category', width: 20 },
      { header: 'Preço Venda (R$)', key: 'price', width: 15 },
      { header: 'Custo (R$)', key: 'cost', width: 15 },
      { header: 'Estoque Atual', key: 'stock_qty', width: 15 },
      { header: 'Estoque Mínimo', key: 'min_stock', width: 15 },
      { header: 'Unidade', key: 'unit', width: 10 },
      { header: 'Valor Total (Venda)', key: 'total_value', width: 20 }
    ];

    products.forEach((p: any) => {
      worksheet.addRow({
        name: p.name,
        sku: p.sku || '-',
        barcode: p.barcode || '-',
        category: p.category || '-',
        price: p.price,
        cost: p.cost || 0,
        stock_qty: p.stock_qty,
        min_stock: p.min_stock,
        unit: p.unit || 'un',
        total_value: p.price * p.stock_qty
      });
    });

    // Formatting
    worksheet.getRow(1).font = { bold: true };
    
    const buffer = await workbook.xlsx.writeBuffer();
    const fileName = `Estoque_Fluxio_${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.xlsx`;
    saveAs(new Blob([buffer]), fileName);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Estoque</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Gerencie seus produtos e movimentações</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleExportXLSX}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[rgb(var(--border))] text-sm hover:bg-[rgb(var(--muted))] transition-colors"
          >
            <Download className="w-4 h-4" /> Exportar XLSX
          </button>
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
            <Plus className="w-4 h-4" /> Novo Produto
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="kpi-card">
          <Package className="w-5 h-5 mb-2" style={{ color: accentPrimary }} />
          <p className="text-xl font-bold">{products.length}</p>
          <p className="text-xs text-[rgb(var(--muted-foreground))]">Total Produtos</p>
        </div>
        <div className="kpi-card">
          <AlertTriangle className="w-5 h-5 mb-2 text-red-500" />
          <p className="text-xl font-bold text-red-500">{criticalCount}</p>
          <p className="text-xs text-[rgb(var(--muted-foreground))]">Estoque Crítico</p>
        </div>
        <div className="kpi-card">
          <BarChart3 className="w-5 h-5 mb-2 text-emerald-500" />
          <p className="text-xl font-bold">{formatCurrency(totalValue)}</p>
          <p className="text-xs text-[rgb(var(--muted-foreground))]">Valor em Estoque</p>
        </div>
        <div className="kpi-card">
          <ArrowUpDown className="w-5 h-5 mb-2 text-blue-500" />
          <p className="text-xl font-bold">{filtered.length}</p>
          <p className="text-xs text-[rgb(var(--muted-foreground))]">Produtos Filtrados</p>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <h3 className="font-semibold text-sm italic">Inventário Geral</h3>
          <div className="relative group md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))] group-focus-within:text-[var(--accent-primary)] transition-colors" />
            <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar por nome ou SKU..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-white/10 bg-white/5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
          </div>
        </div>

        {isLoading && (
          <div className="py-20 text-center">
            <Package className="w-8 h-8 animate-bounce mx-auto mb-4 text-[var(--accent-primary)] opacity-50" />
            <p className="text-sm text-[rgb(var(--muted-foreground))]">Consultando estoque...</p>
          </div>
        )}

        {!isLoading && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-[rgb(var(--muted-foreground))] uppercase tracking-widest text-[10px]">
                  <th className="text-left py-3 px-2 font-bold">Produto</th>
                  <th className="text-left py-3 px-2 font-bold">SKU</th>
                  <th className="text-left py-3 px-2 font-bold">Categoria</th>
                  <th className="text-right py-3 px-2 font-bold">Preço</th>
                  <th className="text-right py-3 px-2 font-bold">Custo</th>
                  <th className="text-center py-3 px-2 font-bold">Estoque</th>
                  <th className="text-center py-3 px-2 font-bold">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p: any) => (
                  <tr key={p.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                    <td className="py-3 px-2 font-semibold">{p.name}</td>
                    <td className="py-3 px-2 text-[rgb(var(--muted-foreground))] font-mono text-[10px] tracking-tighter uppercase">{p.sku || '--'}</td>
                    <td className="py-3 px-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full" style={{ backgroundColor: `${accentPrimary}15`, color: accentPrimary }}>{p.category}</span>
                    </td>
                    <td className="py-3 px-2 text-right font-bold text-emerald-500">{formatCurrency(p.price)}</td>
                    <td className="py-3 px-2 text-right text-[rgb(var(--muted-foreground))] opacity-60">{formatCurrency(p.cost)}</td>
                    <td className="py-3 px-2 text-center">
                      <span className={`inline-flex items-center gap-1 text-[11px] font-black px-2 py-0.5 rounded-full ${
                        (p.stock_qty || 0) <= (p.min_stock || 0) ? 'bg-red-500/10 text-red-500 ring-1 ring-red-500/20 animate-pulse' : 'bg-emerald-500/10 text-emerald-500'
                      }`}>
                        {(p.stock_qty || 0) <= (p.min_stock || 0) && '❗'} {p.stock_qty} {p.unit || 'un'}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center">
                      <button 
                        onClick={() => setDeleteConfirm({ isOpen: true, id: p.id, name: p.name })}
                        className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-20 text-center text-[rgb(var(--muted-foreground))] text-sm italic">Nenhum produto em estoque.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Novo Produto */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm shadow-inner" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-xl glass-card p-10 shadow-2xl border-white/20">
              
              <button onClick={() => setShowModal(false)} className="absolute top-5 right-5 p-2 hover:bg-white/10 rounded-full transition-colors"><X className="w-5 h-5" /></button>

              <div className="mb-10">
                <h3 className="text-3xl font-black mb-2 flex items-center gap-3">
                  <Package className="w-8 h-8" style={{ color: accentPrimary }} /> Novo Produto
                </h3>
                <p className="text-[rgb(var(--muted-foreground))]">Cadastre um novo item no inventário com controle de estoque crítico.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-[0.2em] text-[rgb(var(--muted-foreground))] flex items-center gap-2"><Tag className="w-3 h-3" /> Nome do Produto</label>
                  <input required value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                    placeholder="Ex: Creme Facial 100ml" className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all font-bold" />
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-[rgb(var(--muted-foreground))] flex items-center gap-2"><Hash className="w-3 h-3" /> SKU</label>
                    <input value={formData.sku} onChange={e => setFormData(p => ({ ...p, sku: e.target.value }))}
                      placeholder="SKU-001" className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-[rgb(var(--muted-foreground))] flex items-center gap-2"><QrCode className="w-3 h-3" /> Cod. Barras</label>
                    <input value={formData.barcode} onChange={e => setFormData(p => ({ ...p, barcode: e.target.value }))}
                      placeholder="789..." className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all font-mono" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-[rgb(var(--muted-foreground))] flex items-center gap-2"><DollarSign className="w-3 h-3" /> Preço Venda</label>
                    <input required type="number" step="0.01" value={formData.price} onChange={e => setFormData(p => ({ ...p, price: e.target.value }))}
                      placeholder="0,00" className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all text-emerald-500 font-bold" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-[rgb(var(--muted-foreground))] flex items-center gap-2"><DollarSign className="w-3 h-3" /> Preço Custo</label>
                    <input required type="number" step="0.01" value={formData.cost} onChange={e => setFormData(p => ({ ...p, cost: e.target.value }))}
                      placeholder="0,00" className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all opacity-70" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-5">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-[rgb(var(--muted-foreground))] flex items-center gap-2"><Layers className="w-3 h-3" /> Qtd Inicial</label>
                    <input required type="number" value={formData.stock_qty} onChange={e => setFormData(p => ({ ...p, stock_qty: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all font-bold" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-[rgb(var(--muted-foreground))] flex items-center gap-2"><AlertTriangle className="w-3 h-3" /> Mínimo</label>
                    <input required type="number" value={formData.min_stock} onChange={e => setFormData(p => ({ ...p, min_stock: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all text-red-500 font-bold" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-[rgb(var(--muted-foreground))]">Unidade</label>
                    <select value={formData.unit} onChange={e => setFormData(p => ({ ...p, unit: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] cursor-pointer tracking-widest font-bold">
                      <option className="bg-[rgb(var(--card))]">un</option>
                      <option className="bg-[rgb(var(--card))]">ml</option>
                      <option className="bg-[rgb(var(--card))]">gr</option>
                      <option className="bg-[rgb(var(--card))]">kit</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-4 pt-6">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-4 rounded-2xl border border-white/10 font-black uppercase tracking-widest hover:bg-white/5 transition-all text-xs">Cancelar</button>
                  <button type="submit" disabled={addProduct.isPending} className="flex-[2] py-4 rounded-2xl text-white font-black uppercase tracking-[0.2em] accent-gradient hover:opacity-90 transition-all text-xs shadow-xl shadow-[var(--accent-primary)]/20">
                    {addProduct.isPending ? 'Cadastrando...' : 'Finalizar Cadastro'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmação de Exclusão */}
      <AnimatePresence>
        {deleteConfirm.isOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDeleteConfirm({ isOpen: false, id: '', name: '' })} className="absolute inset-0 bg-black/70 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 30 }}
              className="relative w-full max-w-md glass-card p-10 shadow-2xl border-rose-500/30 text-center">
              
              <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-rose-500/20 text-rose-500">
                <AlertTriangle className="w-10 h-10 animate-shake" />
              </div>

              <h2 className="text-3xl font-black mb-4">Remover Item?</h2>
              <p className="text-[rgb(var(--muted-foreground))] mb-10 leading-relaxed">
                Você está prestes a remover <strong className="text-white font-bold">{deleteConfirm.name}</strong> do inventário. Isso apagará todo o histórico de estoque deste item.
              </p>

              <div className="flex gap-4">
                <button type="button" onClick={() => setDeleteConfirm({ isOpen: false, id: '', name: '' })} className="flex-1 py-4 rounded-2xl border border-white/10 font-black uppercase tracking-widest text-xs hover:bg-white/5 transition-all">Cancelar</button>
                <button onClick={confirmDelete} disabled={deleteProduct.isPending} className="flex-1 py-4 rounded-2xl bg-rose-500 text-white font-black uppercase tracking-widest text-xs hover:bg-rose-600 transition-all shadow-xl shadow-rose-500/30">
                  {deleteProduct.isPending ? 'Removendo...' : 'Sim, Remover'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
