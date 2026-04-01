import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Package, AlertTriangle, ArrowUpDown, BarChart3, Upload } from 'lucide-react';
import { useThemeStore } from '@/store';
import { formatCurrency } from '@/lib/utils';

const products = [
  { id: '1', name: 'Creme Hidratante Premium', sku: 'CHP-001', category: 'Cosméticos', price: 89.90, cost: 35, stock: 3, minStock: 10, unit: 'un' },
  { id: '2', name: 'Shampoo Reconstrutor', sku: 'SHR-002', category: 'Cabelos', price: 54.90, cost: 22, stock: 45, minStock: 15, unit: 'un' },
  { id: '3', name: 'Kit Manicure Profissional', sku: 'KMP-003', category: 'Ferramentas', price: 120.00, cost: 60, stock: 8, minStock: 5, unit: 'kit' },
  { id: '4', name: 'Esmalte Gel UV', sku: 'EGU-004', category: 'Unhas', price: 32.50, cost: 12, stock: 2, minStock: 20, unit: 'un' },
  { id: '5', name: 'Óleo Essencial Lavanda', sku: 'OEL-005', category: 'Aromaterapia', price: 45.00, cost: 18, stock: 30, minStock: 10, unit: 'ml' },
  { id: '6', name: 'Máscara Facial Gold', sku: 'MFG-006', category: 'Facial', price: 68.00, cost: 28, stock: 1, minStock: 8, unit: 'un' },
  { id: '7', name: 'Protetor Solar FPS 50', sku: 'PSF-007', category: 'Proteção', price: 75.00, cost: 30, stock: 22, minStock: 10, unit: 'un' },
  { id: '8', name: 'Base Líquida Matte', sku: 'BLM-008', category: 'Maquiagem', price: 95.00, cost: 40, stock: 15, minStock: 8, unit: 'un' },
];

export default function InventoryPage() {
  const { accentPrimary } = useThemeStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const criticalCount = products.filter(p => p.stock <= p.minStock).length;
  const totalValue = products.reduce((a, p) => a + p.price * p.stock, 0);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Estoque</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Gerencie seus produtos e movimentações</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[rgb(var(--border))] text-sm hover:bg-[rgb(var(--muted))] transition-colors">
            <Upload className="w-4 h-4" /> Importar CSV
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
          <p className="text-xl font-bold">24</p>
          <p className="text-xs text-[rgb(var(--muted-foreground))]">Movimentações/Mês</p>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Produtos</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar por nome ou SKU..."
              className="pl-9 pr-4 py-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm w-64 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[rgb(var(--border))]">
                <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Produto</th>
                <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">SKU</th>
                <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Categoria</th>
                <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Preço</th>
                <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Custo</th>
                <th className="text-center py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Estoque</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 transition-colors cursor-pointer">
                  <td className="py-3 px-2 font-medium">{p.name}</td>
                  <td className="py-3 px-2 text-[rgb(var(--muted-foreground))] font-mono text-xs">{p.sku}</td>
                  <td className="py-3 px-2">
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: `${accentPrimary}15`, color: accentPrimary }}>{p.category}</span>
                  </td>
                  <td className="py-3 px-2 text-right font-semibold">{formatCurrency(p.price)}</td>
                  <td className="py-3 px-2 text-right text-[rgb(var(--muted-foreground))]">{formatCurrency(p.cost)}</td>
                  <td className="py-3 px-2 text-center">
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                      p.stock <= p.minStock ? 'bg-red-500/10 text-red-500 animate-pulse-soft' : 'bg-emerald-500/10 text-emerald-500'
                    }`}>
                      {p.stock <= p.minStock && '⚠️'} {p.stock} {p.unit}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-[rgb(var(--card))] border border-[rgb(var(--border))] rounded-2xl shadow-2xl z-50 p-6">
              <h3 className="text-lg font-bold mb-4">Novo Produto</h3>
              <div className="space-y-3">
                <input placeholder="Nome do produto" className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                <div className="grid grid-cols-2 gap-3">
                  <input placeholder="SKU" className="px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                  <input placeholder="Código de barras" className="px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <input placeholder="Preço (R$)" type="number" className="px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                  <input placeholder="Custo (R$)" type="number" className="px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                  <input placeholder="Estoque" type="number" className="px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                </div>
                <div className="flex gap-2 pt-2">
                  <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">Cancelar</button>
                  <button className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">Salvar</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
