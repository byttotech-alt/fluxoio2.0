import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Filter, DollarSign, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Upload, Download, Loader2, Trash2, X, AlertTriangle, Calendar, Wallet } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useTransactions } from '@/hooks/useTransactions';
import { useThemeStore } from '@/store';
import { formatCurrency } from '@/lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function FinancialPage() {
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const { transactions, isLoading, addTransaction, deleteTransaction } = useTransactions(profile?.id);
  const { accentPrimary } = useThemeStore();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showModal, setShowModal] = useState(false);
  const [filterType, setFilterType] = useState<'todos' | 'receita' | 'despesa'>('todos');
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string; desc: string }>({
    isOpen: false, id: '', desc: ''
  });

  // Modal State
  const [formData, setFormData] = useState({
    type: 'receita' as 'receita' | 'despesa',
    description: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: 'Serviços',
    payment_method: 'PIX'
  });

  const filtered = filterType === 'todos' ? transactions : (transactions as any[]).filter(t => t.type === filterType);
  const totalReceita = (transactions as any[]).filter(t => t.type === 'receita').reduce((a, t) => a + (t.amount || 0), 0);
  const totalDespesa = (transactions as any[]).filter(t => t.type === 'despesa').reduce((a, t) => a + (t.amount || 0), 0);
  const saldo = totalReceita - totalDespesa;
  const margem = totalReceita > 0 ? ((saldo / totalReceita) * 100) : 0;

  // Mock chart data based on real transactions (simplistic)
  const chartData = [
    { day: '01', saldo: saldo * 0.4 },
    { day: '10', saldo: saldo * 0.6 },
    { day: '20', saldo: saldo * 0.8 },
    { day: '30', saldo: saldo },
  ];

  const cards = [
    { label: 'Saldo Atual', value: formatCurrency(saldo), icon: DollarSign, color: accentPrimary },
    { label: 'Receitas', value: formatCurrency(totalReceita), icon: TrendingUp, color: '#10B981' },
    { label: 'Despesas', value: formatCurrency(totalDespesa), icon: TrendingDown, color: '#EF4444' },
    { label: 'Lucro Líquido', value: formatCurrency(saldo), icon: ArrowUpRight, color: '#06B6D4' },
    { label: 'Margem %', value: `${margem.toFixed(1)}%`, icon: TrendingUp, color: '#A855F7' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addTransaction.mutate({
      ...formData,
      amount: Number(formData.amount)
    }, {
      onSuccess: () => {
        setShowModal(false);
        setFormData({
          type: 'receita',
          description: '',
          amount: '',
          date: new Date().toISOString().split('T')[0],
          category: 'Serviços',
          payment_method: 'PIX'
        });
      }
    });
  };

  const confirmDelete = () => {
    if (deleteConfirm.id) {
      deleteTransaction.mutate(deleteConfirm.id, {
        onSuccess: () => {
          setDeleteConfirm({ isOpen: false, id: '', desc: '' });
        }
      });
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Financeiro</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Controle receitas, despesas e fluxo de caixa</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[rgb(var(--border))] text-sm hover:bg-[rgb(var(--muted))] transition-colors">
            <Download className="w-4 h-4" /> Exportar
          </button>
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
            <Plus className="w-4 h-4" /> Novo Lançamento
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="kpi-card">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-3" style={{ backgroundColor: `${card.color}15` }}>
              <card.icon className="w-4 h-4" style={{ color: card.color }} />
            </div>
            <p className="text-lg font-bold">{card.value}</p>
            <p className="text-xs text-[rgb(var(--muted-foreground))]">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Cash Flow Chart */}
      <div className="glass-card p-6">
        <h3 className="font-semibold mb-4 text-sm">Fluxo de Caixa Mensal</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="saldoGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={accentPrimary} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={accentPrimary} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
              <XAxis dataKey="day" stroke="rgb(148,163,184)" fontSize={12} />
              <YAxis stroke="rgb(148,163,184)" fontSize={12} tickFormatter={(v) => `R$ ${v / 1000}k`} />
              <Tooltip contentStyle={{ backgroundColor: 'rgb(var(--card))', border: '1px solid rgb(var(--border))', borderRadius: '12px', color: 'rgb(var(--foreground))' }} itemStyle={{ color: 'rgb(var(--foreground))' }} />
              <Area type="monotone" dataKey="saldo" stroke={accentPrimary} fill="url(#saldoGrad)" strokeWidth={2} name="Saldo Acumulado" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transactions */}
      <div className="glass-card p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <h3 className="font-semibold text-sm">Últimos Lançamentos</h3>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))] group-focus-within:text-[var(--accent-primary)]" />
              <input placeholder="Buscar lançamentos..." className="pl-9 pr-4 py-2 rounded-xl border border-white/10 bg-white/5 text-sm w-48 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
            </div>
            <div className="flex gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
              {(['todos', 'receita', 'despesa'] as const).map(type => (
                <button key={type} onClick={() => setFilterType(type)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${filterType === type ? 'text-white shadow-lg' : 'text-[rgb(var(--muted-foreground))] hover:bg-white/5'}`}
                  style={filterType === type ? { background: accentPrimary } : {}}>
                  {type === 'todos' ? 'Todos' : type === 'receita' ? 'Receitas' : 'Despesas'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {isLoading && (
          <div className="py-20 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-[var(--accent-primary)]" />
            <p className="text-sm text-[rgb(var(--muted-foreground))]">Carregando transações...</p>
          </div>
        )}

        {!isLoading && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Lançamento</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Categoria</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium text-center">Método</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium text-center">Data</th>
                  <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Valor</th>
                  <th className="text-center py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((tx: any) => (
                  <tr key={tx.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${tx.type === 'receita' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                          {tx.type === 'receita' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                        </div>
                        <span className="font-semibold">{tx.description}</span>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-[rgb(var(--muted-foreground))]">{tx.category}</td>
                    <td className="py-3 px-2 text-center">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[rgb(var(--muted-foreground))]">
                        {tx.payment_method}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center text-[rgb(var(--muted-foreground))]">{new Date(tx.date).toLocaleDateString('pt-BR')}</td>
                    <td className={`py-3 px-2 text-right font-bold ${tx.type === 'receita' ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {tx.type === 'receita' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <button 
                        onClick={() => setDeleteConfirm({ isOpen: true, id: tx.id, desc: tx.description })}
                        className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-20 text-center text-[rgb(var(--muted-foreground))]">Nenhum lançamento encontrado.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* New Transaction Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg glass-card p-8 shadow-2xl border-white/20">
              
              <div className="mb-8">
                <h3 className="text-2xl font-bold mb-2">Novo Lançamento</h3>
                <p className="text-[rgb(var(--muted-foreground))] text-sm">Registre uma nova entrada ou saída do seu caixa.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex gap-2 p-1 bg-white/5 rounded-2xl border border-white/10">
                  <button 
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, type: 'receita' }))}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${formData.type === 'receita' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-[rgb(var(--muted-foreground))] hover:bg-white/5'}`}
                  >
                    <ArrowUpRight className="w-4 h-4" /> Receita
                  </button>
                  <button 
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, type: 'despesa' }))}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${formData.type === 'despesa' ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' : 'text-[rgb(var(--muted-foreground))] hover:bg-white/5'}`}
                  >
                    <ArrowDownRight className="w-4 h-4" /> Despesa
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-[rgb(var(--muted-foreground))] uppercase tracking-widest pl-1">Descrição</label>
                  <div className="relative group">
                    <Wallet className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))] group-focus-within:text-[var(--accent-primary)] transition-colors" />
                    <input required 
                      value={formData.description}
                      onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
                      placeholder="Ex: Consultoria Projeto X" 
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[rgb(var(--muted-foreground))] uppercase tracking-widest pl-1">Valor (R$)</label>
                    <div className="relative group">
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))] group-focus-within:text-[var(--accent-primary)]" />
                      <input required type="number" step="0.01"
                        value={formData.amount}
                        onChange={e => setFormData(p => ({ ...p, amount: e.target.value }))}
                        placeholder="0,00" 
                        className="w-full pl-12 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[rgb(var(--muted-foreground))] uppercase tracking-widest pl-1">Data</label>
                    <div className="relative group">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))] group-focus-within:text-[var(--accent-primary)]" />
                      <input required type="date"
                        value={formData.date}
                        onChange={e => setFormData(p => ({ ...p, date: e.target.value }))}
                        className="w-full pl-12 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all" 
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[rgb(var(--muted-foreground))] uppercase tracking-widest pl-1">Categoria</label>
                    <select 
                      value={formData.category}
                      onChange={e => setFormData(p => ({ ...p, category: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] appearance-none cursor-pointer"
                    >
                      <option className="bg-[rgb(var(--card))]">Serviços</option>
                      <option className="bg-[rgb(var(--card))]">Produtos</option>
                      <option className="bg-[rgb(var(--card))]">Fixos</option>
                      <option className="bg-[rgb(var(--card))]">Variáveis</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[rgb(var(--muted-foreground))] uppercase tracking-widest pl-1">Método</label>
                    <select 
                      value={formData.payment_method}
                      onChange={e => setFormData(p => ({ ...p, payment_method: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] appearance-none cursor-pointer"
                    >
                      <option className="bg-[rgb(var(--card))]">PIX</option>
                      <option className="bg-[rgb(var(--card))]">Boleto</option>
                      <option className="bg-[rgb(var(--card))]">Crédito</option>
                      <option className="bg-[rgb(var(--card))]">Transferência</option>
                    </select>
                  </div>
                </div>

                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="group border-2 border-dashed border-white/10 rounded-2xl p-6 text-center cursor-pointer hover:border-[var(--accent-primary)] hover:bg-white/[0.02] transition-all"
                >
                  <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => console.log(e.target.files)} />
                  <div className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                    <Upload className="w-5 h-5 text-[rgb(var(--muted-foreground))] group-hover:text-[var(--accent-primary)]" />
                  </div>
                  <p className="text-xs font-bold text-[rgb(var(--muted-foreground))] uppercase tracking-widest">Anexar comprovante</p>
                  <p className="text-[10px] text-[rgb(var(--muted-foreground))] mt-1">PDF, PNG ou JPG (Max. 5MB)</p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 rounded-xl border border-white/10 font-bold hover:bg-white/5 transition-colors text-sm">Cancelar</button>
                  <button type="submit" disabled={addTransaction.isPending} className="flex-[2] py-3 rounded-xl text-white font-bold accent-gradient hover:opacity-90 transition-opacity text-sm">
                    {addTransaction.isPending ? 'Salvando...' : 'Realizar Lançamento'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirm({ isOpen: false, id: '', desc: '' })} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md glass-card p-8 shadow-2xl border-rose-500/20 text-center"
            >
              <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-rose-500/20 text-rose-500">
                <AlertTriangle className="w-8 h-8" />
              </div>

              <h2 className="text-2xl font-bold mb-3">Excluir Lançamento?</h2>
              <p className="text-[rgb(var(--muted-foreground))] mb-8">
                Tem certeza que deseja remover <strong className="text-white">{deleteConfirm.desc}</strong>? 
                Esta ação não pode ser desfeita.
              </p>

              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setDeleteConfirm({ isOpen: false, id: '', desc: '' })} 
                  className="flex-1 py-3 rounded-xl border border-white/10 font-semibold hover:bg-white/5 transition-colors text-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="button" 
                  onClick={confirmDelete}
                  disabled={deleteTransaction.isPending}
                  className="flex-1 py-3 rounded-xl bg-rose-500 text-white font-bold hover:bg-rose-600 transition-colors shadow-lg shadow-rose-500/20 text-sm"
                >
                  {deleteTransaction.isPending ? 'Excluindo...' : 'Sim, Excluir'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
