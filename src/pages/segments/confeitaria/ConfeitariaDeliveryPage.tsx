import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, MapPin, DollarSign, Clock, Map } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type WorkingDay = {
  active: boolean;
  start: string;
  end: string;
};

type DeliveryConfig = {
  radiusKm: number;
  ratePerKm: number;
  minOrder: number;
  schedule: {
    seg: WorkingDay;
    ter: WorkingDay;
    qua: WorkingDay;
    qui: WorkingDay;
    sex: WorkingDay;
    sab: WorkingDay;
    dom: WorkingDay;
  };
};

const DEFAULT_SCHEDULE: DeliveryConfig['schedule'] = {
  seg: { active: true, start: '09:00', end: '18:00' },
  ter: { active: true, start: '09:00', end: '18:00' },
  qua: { active: true, start: '09:00', end: '18:00' },
  qui: { active: true, start: '09:00', end: '18:00' },
  sex: { active: true, start: '09:00', end: '18:00' },
  sab: { active: true, start: '10:00', end: '14:00' },
  dom: { active: false, start: '00:00', end: '00:00' },
};

const DAYS_OF_WEEK = [
  { key: 'seg', label: 'Segunda-feira' },
  { key: 'ter', label: 'Terça-feira' },
  { key: 'qua', label: 'Quarta-feira' },
  { key: 'qui', label: 'Quinta-feira' },
  { key: 'sex', label: 'Sexta-feira' },
  { key: 'sab', label: 'Sábado' },
  { key: 'dom', label: 'Domingo' },
] as const;

export function ConfeitariaDeliveryPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  
  // We fetch a specific 'config_delivery' record
  const { records, isLoading, addRecord, updateRecord, isAdding, isUpdating } = useSegmentData<DeliveryConfig>('confeitaria', 'config_delivery', profile?.id);
  
  const [config, setConfig] = useState<DeliveryConfig>({
    radiusKm: 15,
    ratePerKm: 2.50,
    minOrder: 40.00,
    schedule: DEFAULT_SCHEDULE
  });

  const [recordId, setRecordId] = useState<string | null>(null);

  // Sync with DB
  useEffect(() => {
    if (records.length > 0) {
      setConfig(records[0].data);
      setRecordId(records[0].id);
    }
  }, [records]);

  const handleSave = async () => {
    try {
      if (recordId) {
        await updateRecord({ id: recordId, newData: config });
        toast.success('Configurações de delivery atualizadas.');
      } else {
        const result = await addRecord(config);
        setRecordId(result.id);
        toast.success('Regras de delivery ativadas!');
      }
    } catch (error) {
      toast.error('Erro ao salvar as configurações.');
    }
  };

  const isSaving = isAdding || isUpdating;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-4xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Delivery e Logística</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Configure taxas, raio e horários de entrega locais.</p>
        </div>
        <button 
          onClick={handleSave} 
          disabled={isLoading || isSaving}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-semibold accent-gradient hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {isSaving ? (
             <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
             <Save className="w-4 h-4" />
          )}
          {isSaving ? 'Salvando...' : 'Salvar Alterações'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Painel Esquerdo: Taxas e Distância */}
        <div className="space-y-6">
           <div className="glass-card p-6 border-t-2" style={{ borderTopColor: accentPrimary }}>
              <div className="flex items-center gap-3 mb-6 border-b border-[rgb(var(--border))]/30 pb-4">
                 <div className="w-10 h-10 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center">
                    <Map className="w-5 h-5 text-[var(--accent-primary)]" />
                 </div>
                 <div>
                    <h2 className="text-lg font-bold">Raio e Preço</h2>
                    <p className="text-xs text-[rgb(var(--muted-foreground))]">Como você cobra por CEP e km.</p>
                 </div>
              </div>

              <div className="space-y-5">
                 <div>
                   <label className="flex items-center gap-2 text-sm font-medium text-slate-200 mb-2">
                     <MapPin className="w-4 h-4" /> Raio Máximo de Entrega (Km)
                   </label>
                   <input 
                     type="number" 
                     value={config.radiusKm} 
                     onChange={e => setConfig({...config, radiusKm: parseFloat(e.target.value) || 0})}
                     className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] focus:ring-2 focus:ring-[var(--accent-primary)]" 
                   />
                   <p className="text-[11px] text-[rgb(var(--muted-foreground))] mt-1">Acima desta distância o delivery não é autorizado.</p>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="flex items-center gap-2 text-sm font-medium text-slate-200 mb-2">
                        <DollarSign className="w-4 h-4" /> Taxa por Km (R$)
                      </label>
                      <input 
                        type="number" step="0.50"
                        value={config.ratePerKm} 
                        onChange={e => setConfig({...config, ratePerKm: parseFloat(e.target.value) || 0})}
                        className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] focus:ring-2 focus:ring-[var(--accent-primary)]" 
                      />
                    </div>
                    <div>
                      <label className="flex items-center gap-2 text-sm font-medium text-slate-200 mb-2">
                        <DollarSign className="w-4 h-4" /> Pedido Mínimo (R$)
                      </label>
                      <input 
                        type="number" step="5.00"
                        value={config.minOrder} 
                        onChange={e => setConfig({...config, minOrder: parseFloat(e.target.value) || 0})}
                        className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] focus:ring-2 focus:ring-[var(--accent-primary)]" 
                      />
                    </div>
                 </div>
                 
                 {/* Visualizador da formula de delivery */}
                 <div className="p-4 bg-[rgb(var(--muted))]/50 rounded-xl border border-[rgb(var(--border))]/50 mt-4">
                   <p className="text-xs text-slate-400 font-medium">Exemplo Prático:</p>
                   <p className="text-sm mt-1">
                     Uma entrega de <strong className="text-white">10 km</strong> custará <strong style={{color: accentPrimary}}>{(10 * config.ratePerKm).toLocaleString('pt-BR', {style: 'currency', currency:'BRL'})}</strong> na tela de fechamento.
                   </p>
                 </div>
              </div>
           </div>
        </div>

        {/* Painel Direito: Horários de Funcionamento */}
        <div className="glass-card p-6 border-t-2" style={{ borderTopColor: accentPrimary }}>
            <div className="flex items-center gap-3 mb-6 border-b border-[rgb(var(--border))]/30 pb-4">
              <div className="w-10 h-10 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center">
                  <Clock className="w-5 h-5 text-[var(--accent-primary)]" />
              </div>
              <div>
                  <h2 className="text-lg font-bold">Grade de Horários</h2>
                  <p className="text-xs text-[rgb(var(--muted-foreground))]">Dias e janelas onde a loja envia pedidos.</p>
              </div>
            </div>

            <div className="space-y-3">
              {DAYS_OF_WEEK.map(({ key, label }) => {
                const dayConfig = config.schedule[key as keyof DeliveryConfig['schedule']];
                return (
                  <div key={key} className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${dayConfig.active ? 'border-[rgb(var(--border))] bg-[rgb(var(--background))]/50' : 'border-transparent opacity-50 bg-[rgb(var(--muted))]/30'}`}>
                     <div className="flex items-center gap-3 w-40">
                        <input 
                           type="checkbox" 
                           checked={dayConfig.active}
                           onChange={(e) => {
                             setConfig({
                               ...config, 
                               schedule: { ...config.schedule, [key]: { ...dayConfig, active: e.target.checked } }
                             });
                           }}
                           className="w-4 h-4 rounded border-[rgb(var(--border))] bg-[rgb(var(--background))] text-[var(--accent-primary)] focus:ring-[var(--accent-primary)]" 
                        />
                        <span className={`text-sm font-medium ${dayConfig.active ? 'text-slate-200' : 'text-slate-500'}`}>{label}</span>
                     </div>
                     
                     <div className="flex items-center gap-2">
                        <input 
                          type="time" 
                          disabled={!dayConfig.active}
                          value={dayConfig.start}
                          onChange={(e) => {
                             setConfig({
                               ...config, 
                               schedule: { ...config.schedule, [key]: { ...dayConfig, start: e.target.value } }
                             });
                           }}
                          className={`w-28 px-2 py-1.5 rounded-lg border text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)] ${dayConfig.active ? 'border-[rgb(var(--border))] bg-[rgb(var(--background))]' : 'border-transparent bg-transparent'}`} 
                        />
                        <span className="text-slate-500 text-xs font-bold">até</span>
                        <input 
                          type="time" 
                          disabled={!dayConfig.active}
                          value={dayConfig.end}
                          onChange={(e) => {
                             setConfig({
                               ...config, 
                               schedule: { ...config.schedule, [key]: { ...dayConfig, end: e.target.value } }
                             });
                           }}
                          className={`w-28 px-2 py-1.5 rounded-lg border text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)] ${dayConfig.active ? 'border-[rgb(var(--border))] bg-[rgb(var(--background))]' : 'border-transparent bg-transparent'}`} 
                        />
                     </div>
                  </div>
                );
              })}
            </div>
        </div>

      </div>
    </motion.div>
  );
}
