import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Star, Users, History, Settings, TrendingUp, Search } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type FidelidadeConfig = {
  pointsPerReal: number;
  pointsToRedeem: number;
  validityDays: number;
};

type ClientPoints = {
  clientName: string;
  points: number;
  lastUpdated: string;
};

export function BelezaFidelidadePage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  
  // 1. Fidelidade Settings
  const { records: configRecords, isLoading: isLoadingConfig, addRecord: addConfig, updateRecord: updateConfig, isAdding: isAddingConfig, isUpdating: isUpdatingConfig } = useSegmentData<FidelidadeConfig>('beleza', 'config_fidelidade', profile?.id);
  
  // 2. Client Points Records
  const { records: clientRecords, isLoading: isLoadingClients } = useSegmentData<ClientPoints>('beleza', 'cliente_pontos', profile?.id);

  const [config, setConfig] = useState<FidelidadeConfig>({
    pointsPerReal: 1,
    pointsToRedeem: 100,
    validityDays: 90
  });

  const [configId, setConfigId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Sync settings with DB
  useEffect(() => {
    if (configRecords.length > 0) {
      setConfig(configRecords[0].data);
      setConfigId(configRecords[0].id);
    }
  }, [configRecords]);

  const handleSaveConfig = async () => {
    try {
      if (configId) {
        await updateConfig({ id: configId, newData: config });
        toast.success('Configurações de fidelidade atualizadas.');
      } else {
        const result = await addConfig(config);
        setConfigId(result.id);
        toast.success('Programa de fidelidade ativado!');
      }
    } catch (error) {
      toast.error('Erro ao salvar as configurações.');
    }
  };

  const filteredClients = clientRecords.filter(c => 
    c.data.clientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isSaving = isAddingConfig || isUpdatingConfig;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Programa de Fidelidade</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Retenha seus clientes com um sistema de pontos inteligente</p>
        </div>
        <button 
          onClick={handleSaveConfig} 
          disabled={isLoadingConfig || isSaving}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-semibold accent-gradient hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {isSaving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
          {isSaving ? 'Salvando...' : 'Salvar Alterações'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Painel Esquerdo: Regras de Pontuação */}
        <div className="glass-card p-6 border-t-2" style={{ borderTopColor: accentPrimary }}>
            <div className="flex items-center gap-3 mb-6 border-b border-[rgb(var(--border))]/30 pb-4">
              <div className="w-10 h-10 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center">
                  <Star className="w-5 h-5 text-[var(--accent-primary)]" />
              </div>
              <div>
                  <h2 className="text-lg font-bold">Regras de Pontos</h2>
                  <p className="text-xs text-[rgb(var(--muted-foreground))]">Como o cliente ganha e gasta pontos.</p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-200 mb-2">
                   Ganha: Pontos por R$ 1,00 gasto
                </label>
                <input 
                  type="number" 
                  value={config.pointsPerReal} 
                  onChange={e => setConfig({...config, pointsPerReal: parseFloat(e.target.value) || 0})}
                  className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] focus:ring-2 focus:ring-[var(--accent-primary)]" 
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-200 mb-2">
                   Resgate: Pontos para desbloquear benefício
                </label>
                <input 
                  type="number" 
                  value={config.pointsToRedeem} 
                  onChange={e => setConfig({...config, pointsToRedeem: parseInt(e.target.value) || 0})}
                  className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] focus:ring-2 focus:ring-[var(--accent-primary)]" 
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-200 mb-2">
                   Validade dos Pontos
                </label>
                <select 
                  value={config.validityDays} 
                  onChange={e => setConfig({...config, validityDays: parseInt(e.target.value) || 90})}
                  className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] focus:ring-2 focus:ring-[var(--accent-primary)] text-slate-100"
                >
                  <option value="30">30 dias</option>
                  <option value="60">60 dias</option>
                  <option value="90">90 dias (Padrão)</option>
                  <option value="180">180 dias</option>
                  <option value="365">1 ano</option>
                </select>
              </div>
              
              <div className="p-4 bg-[rgb(var(--muted))]/30 rounded-xl border border-[rgb(var(--border))]/50 mt-4">
                <p className="text-xs text-slate-400 font-medium">Resumo do Programa:</p>
                <p className="text-sm mt-1 text-slate-100 leading-relaxed">
                  Ao gastar <strong style={{color: accentPrimary}}>R$ 100,00</strong>, o cliente ganha <strong className="text-white">{100 * config.pointsPerReal} pontos</strong>.
                  Para cada <strong className="text-white">{config.pointsToRedeem} pontos</strong> acumulados nos últimos <strong className="text-white">{config.validityDays} dias</strong>, ele terá direito a 01 resgate.
                </p>
              </div>
            </div>
        </div>

        {/* Painel Direito: Saldo de Clientes */}
        <div className="glass-card p-6 flex flex-col h-full bg-[rgb(var(--card))]/50">
            <div className="flex items-center gap-3 mb-6">
              <Users className="w-5 h-5 text-blue-400" />
              <h2 className="text-lg font-bold">Saldo de Clientes</h2>
            </div>

            <div className="relative mb-4">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
               <input 
                 value={searchTerm} 
                 onChange={e => setSearchTerm(e.target.value)}
                 placeholder="Buscar por nome do cliente..."
                 className="w-full pl-9 pr-4 py-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)] placeholder:text-xs" 
               />
            </div>

            <div className="flex-1 overflow-y-auto max-h-[400px] scrollbar-thin rounded-xl">
               {isLoadingClients ? (
                 <div className="py-8 flex justify-center"><div className="animate-spin rounded-full h-6 w-6 border-b-2" style={{ borderColor: accentPrimary }}></div></div>
               ) : filteredClients.length === 0 ? (
                 <div className="py-20 text-center text-[rgb(var(--muted-foreground))] flex flex-col items-center">
                   <History className="w-12 h-12 mb-3 opacity-20" />
                   <p className="text-xs uppercase tracking-widest font-bold">Nenhum saldo registrado</p>
                 </div>
               ) : (
                 <div className="space-y-2 pr-1">
                   {filteredClients.map(client => (
                     <div key={client.id} className="flex items-center justify-between p-3 rounded-xl border border-[rgb(var(--border))]/50 bg-[rgb(var(--background))]/30 hover:bg-[rgb(var(--background))] transition-colors">
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center text-[10px] font-bold">
                              {client.data.clientName.charAt(0).toUpperCase()}
                           </div>
                           <div>
                              <p className="text-sm font-bold text-slate-100">{client.data.clientName}</p>
                              <p className="text-[10px] text-slate-500 italic">Atualizado em {new Date(client.data.lastUpdated).toLocaleDateString('pt-BR')}</p>
                           </div>
                        </div>
                        <div className="text-right">
                           <p className="text-sm font-black text-amber-500 flex items-center gap-1 justify-end">
                              {client.data.points} <Star className="w-3 h-3 fill-amber-500" />
                           </p>
                           {client.data.points >= config.pointsToRedeem && (
                              <button className="mt-1 text-[9px] font-black uppercase text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded animate-pulse">RESGATE DISPONÍVEL</button>
                           )}
                        </div>
                     </div>
                   ))}
                 </div>
               )}
            </div>

            <button className="mt-6 w-full py-3 border border-dashed border-[rgb(var(--border))] hover:border-[var(--accent-primary)] hover:bg-[rgb(var(--muted))]/20 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold text-slate-400 hover:text-[var(--accent-primary)] transition-all">
               <TrendingUp className="w-4 h-4" /> Lançar Pontos Manualmente
            </button>
        </div>

      </div>
    </motion.div>
  );
}
