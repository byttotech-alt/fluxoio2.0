import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, BadgeDollarSign, Save, RefreshCcw, TrendingUp } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { formatCurrency } from '@/lib/utils';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type Comissao = {
  professionalName: string;
  serviceName: string;
  commissionPercent: number;
  monthlyValue: number;
};

export function BelezaComissoesPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { records, isLoading, updateRecord } = useSegmentData<Comissao>('beleza', 'comissoes', profile?.id);

  const filtered = records.filter(p => 
    p.data.professionalName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.data.serviceName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUpdatePercent = async (id: string, currentData: Comissao, newPercent: number) => {
    try {
      await updateRecord({ id, newData: { ...currentData, commissionPercent: newPercent } });
      toast.success('Percentual de comissão atualizado.');
    } catch (error) {
      toast.error('Erro ao atualizar comissão.');
    }
  };

  const totalComissoes = records.reduce((acc, r) => acc + r.data.monthlyValue, 0);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Comissões</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Configure e acompanhe os ganhos da sua equipe</p>
        </div>
        <div className="flex items-center gap-2">
           <button 
             onClick={() => { setIsRefreshing(true); setTimeout(() => setIsRefreshing(false), 800); }} 
             className="p-2 rounded-xl border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors"
           >
             <RefreshCcw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
           </button>
           <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
             <TrendingUp className="w-4 h-4" />
             <span className="text-sm font-bold">Total Mês: {formatCurrency(totalComissoes)}</span>
           </div>
        </div>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar por profissional ou serviço..."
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
              <BadgeDollarSign className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
            </div>
            <h3 className="text-lg font-medium mb-2">Nenhuma comissão ativa</h3>
            <p className="text-[rgb(var(--muted-foreground))] mb-4">Os dados de comissão aparecerão aqui conforme os serviços forem realizados.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgb(var(--border))]">
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Profissional</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Serviço Realizado</th>
                  <th className="text-center py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Comissão (%)</th>
                  <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Valor a Pagar (Mês)</th>
                  <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 transition-colors">
                    <td className="py-3 px-2 font-bold text-slate-100">{item.data.professionalName}</td>
                    <td className="py-3 px-2 text-slate-300 font-medium">{item.data.serviceName}</td>
                    <td className="py-3 px-2 text-center">
                       <div className="flex items-center justify-center gap-2">
                          <input 
                            type="number" 
                            className="w-16 px-2 py-1 rounded bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-center text-xs font-bold focus:ring-1 focus:ring-[var(--accent-primary)]"
                            defaultValue={item.data.commissionPercent}
                            onBlur={(e) => {
                              const val = parseFloat(e.target.value);
                              if (val !== item.data.commissionPercent) {
                                handleUpdatePercent(item.id, item.data, val);
                              }
                            }}
                          />
                          <span className="text-[rgb(var(--muted-foreground))] text-xs">%</span>
                       </div>
                    </td>
                    <td className="py-3 px-2 text-right font-bold text-emerald-500">
                      {formatCurrency(item.data.monthlyValue)}
                    </td>
                    <td className="py-3 px-2 text-right">
                       <button 
                         className="p-1.5 text-[rgb(var(--muted-foreground))] hover:text-white bg-[rgb(var(--muted))] rounded-lg transition-colors cursor-help"
                         title="Calcular comissão baseada em vendas reais"
                       >
                         <Save className="w-4 h-4" />
                       </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </motion.div>
  );
}
