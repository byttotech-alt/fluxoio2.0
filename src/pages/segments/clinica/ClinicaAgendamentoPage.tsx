import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, CalendarHeart, Settings, Bell, Clock } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type AgendamentoConfig = {
  durationMinutes: number;
  intervalMinutes: number;
  autoConfirm: boolean;
  reminderMessage: string;
};

export function ClinicaAgendamentoPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  
  // Single settings mapping
  const { records, isLoading, addRecord, updateRecord, isAdding, isUpdating } = useSegmentData<AgendamentoConfig>('clinica', 'config_agendamento', profile?.id);
  
  const [config, setConfig] = useState<AgendamentoConfig>({
    durationMinutes: 30,
    intervalMinutes: 0,
    autoConfirm: false,
    reminderMessage: 'Olá {paciente}, lembramos da sua consulta agendada para {data} às {hora}. Responda SIM para confirmar.'
  });

  const [recordId, setRecordId] = useState<string | null>(null);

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
        toast.success('Configurações de agendamento atualizadas.');
      } else {
        const result = await addRecord(config);
        setRecordId(result.id);
        toast.success('Regras de agendamento salvas no sistema!');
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
          <h1 className="text-2xl font-bold">Automação de Agendamentos</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Configure fluxos, duração de consultas e réguas de relacionamento.</p>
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Painel Esquerdo: Parametros Temporais */}
        <div className="glass-card p-6 border-t-2" style={{ borderTopColor: accentPrimary }}>
           <div className="flex items-center gap-3 mb-6 border-b border-[rgb(var(--border))]/30 pb-4">
              <div className="w-10 h-10 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center">
                 <Clock className="w-5 h-5 text-[var(--accent-primary)]" />
              </div>
              <div>
                 <h2 className="text-lg font-bold">Bloqueios na Agenda</h2>
                 <p className="text-xs text-[rgb(var(--muted-foreground))]">Tempos padrão por consulta e vãos.</p>
              </div>
           </div>

           <div className="space-y-6">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-200 mb-2">
                   Duração Média da Consulta
                </label>
                <select 
                  value={config.durationMinutes} 
                  onChange={e => setConfig({...config, durationMinutes: parseInt(e.target.value) || 30})}
                  className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] focus:ring-2 focus:ring-[var(--accent-primary)] text-slate-100"
                >
                  <option value="15">15 minutos (Retorno Rápido)</option>
                  <option value="30">30 minutos (Padrão)</option>
                  <option value="45">45 minutos</option>
                  <option value="60">1 hora (Primeira Consulta)</option>
                  <option value="90">1 hora e 30 minutos</option>
                  <option value="120">2 horas (Cirurgias Menores)</option>
                </select>
                <p className="text-[11px] text-[rgb(var(--muted-foreground))] mt-1.5">Isso irá formatar o calendário quando um Agendamento rápido for acionado.</p>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-200 mb-2">
                   Intervalo de Limpeza/Sala entre atendimentos
                </label>
                <select 
                  value={config.intervalMinutes} 
                  onChange={e => setConfig({...config, intervalMinutes: parseInt(e.target.value) || 0})}
                  className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] focus:ring-2 focus:ring-[var(--accent-primary)] text-slate-100"
                >
                  <option value="0">Nenhum (Emendado)</option>
                  <option value="5">5 minutos</option>
                  <option value="10">10 minutos</option>
                  <option value="15">15 minutos (Esterilização)</option>
                  <option value="30">30 minutos</option>
                </select>
              </div>
           </div>
        </div>

        {/* Painel Direito: Notificações e Confirmações */}
        <div className="glass-card p-6 border-t-2" style={{ borderTopColor: accentPrimary }}>
           <div className="flex items-center gap-3 mb-6 border-b border-[rgb(var(--border))]/30 pb-4">
              <div className="w-10 h-10 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center">
                 <Bell className="w-5 h-5 text-[var(--accent-primary)]" />
              </div>
              <div>
                 <h2 className="text-lg font-bold">Comunicação e Disparos</h2>
                 <p className="text-xs text-[rgb(var(--muted-foreground))]">Lembretes por WhatsApp ou SMS.</p>
              </div>
           </div>

           <div className="space-y-6">
              
              <div className="flex items-center gap-3 p-4 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--muted))]/20 hover:bg-[rgb(var(--muted))]/40 transition-colors cursor-pointer" onClick={() => setConfig({...config, autoConfirm: !config.autoConfirm})}>
                <input 
                  type="checkbox" 
                  checked={config.autoConfirm}
                  onChange={e => setConfig({...config, autoConfirm: e.target.checked})}
                  className="w-5 h-5 rounded border-[rgb(var(--border))] bg-[rgb(var(--background))] text-[var(--accent-primary)] focus:ring-[var(--accent-primary)] cursor-pointer"
                />
                <div>
                   <p className="font-semibold text-slate-200 text-sm">Confirmações e Aceites Automáticos</p>
                   <p className="text-xs text-slate-400">Ativa imediatamente a primeira consulta reservada por links externos.</p>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-200 mb-2">
                   Template Mensagem de Lembrete (24h antes)
                </label>
                <textarea 
                  value={config.reminderMessage} 
                  onChange={e => setConfig({...config, reminderMessage: e.target.value})}
                  className="w-full px-4 py-3 min-h-[140px] rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] focus:ring-2 focus:ring-[var(--accent-primary)] text-slate-200 leading-relaxed font-mono text-sm resize-none"
                  placeholder="Olá {paciente}, lembramos..."
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                   <button onClick={() => setConfig({...config, reminderMessage: config.reminderMessage + '{paciente} '})} className="px-2 py-1 text-[10px] bg-[rgb(var(--muted))] text-slate-300 hover:text-white rounded"> {`{paciente}`} </button>
                   <button onClick={() => setConfig({...config, reminderMessage: config.reminderMessage + '{data} '})} className="px-2 py-1 text-[10px] bg-[rgb(var(--muted))] text-slate-300 hover:text-white rounded"> {`{data}`} </button>
                   <button onClick={() => setConfig({...config, reminderMessage: config.reminderMessage + '{hora} '})} className="px-2 py-1 text-[10px] bg-[rgb(var(--muted))] text-slate-300 hover:text-white rounded"> {`{hora}`} </button>
                   <button onClick={() => setConfig({...config, reminderMessage: config.reminderMessage + '{clinica} '})} className="px-2 py-1 text-[10px] bg-[rgb(var(--muted))] text-slate-300 hover:text-white rounded"> {`{clinica}`} </button>
                </div>
              </div>
           </div>
        </div>

      </div>
    </motion.div>
  );
}
