import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Trash2, Key, Globe, Code2, Copy, RefreshCw, Layers, ShieldCheck, HelpCircle, Terminal } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type ApiKey = {
  name: string;
  token: string;
  lastUsed: string;
  environment: 'producao' | 'sandbox';
};

export function MultissegmentoApiPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { records, isLoading, addRecord, deleteRecord } = useSegmentData<ApiKey>('multissegmento', 'api_keys', profile?.id);

  const [formData, setFormData] = useState<ApiKey>({
    name: '',
    token: `flx_${Math.random().toString(36).substring(2, 20)}`,
    lastUsed: 'Nunca',
    environment: 'producao'
  });

  const handleOpenModal = () => {
    setFormData({ name: '', token: `flx_${Math.random().toString(36).substring(2, 20)}`, lastUsed: 'Nunca', environment: 'producao' });
    setShowModal(true);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Chave copiada para a área de transferência!');
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      toast.error('Informe um nome para a aplicação/chave.');
      return;
    }

    try {
      await addRecord(formData);
      toast.success('Nova chave de API gerada!');
      setShowModal(false);
    } catch (error) {
      toast.error('Erro ao gerar chave.');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-6xl mx-auto pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold italic font-serif flex items-center gap-3">
             <Terminal className="w-7 h-7 text-emerald-500" />
             API & Integrações
          </h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Integre o Fluxio com seu ERP, Website ou Ferramenta Externa</p>
        </div>
        <button onClick={handleOpenModal} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold accent-gradient hover:opacity-90 transition-all shadow-xl shadow-emerald-500/10">
          <Plus className="w-4 h-4" /> Gerar Nova Chave
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         
         {/* Chaves de API */}
         <div className="lg:col-span-2 space-y-6">
            <div className="glass-card p-6">
               <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
                  <Key className="w-4 h-4" /> Tokens de Acesso Ativos
               </h3>

               {isLoading ? (
                  <div className="py-20 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: accentPrimary }}></div></div>
               ) : records.length === 0 ? (
                  <div className="py-16 text-center border-2 border-dashed border-[rgb(var(--border))] rounded-2xl">
                     <p className="text-sm text-slate-500 font-medium">Nenhuma chave de API gerada até o momento.</p>
                  </div>
               ) : (
                  <div className="space-y-3">
                     {records.map(key => (
                        <div key={key.id} className="p-4 rounded-xl border border-[rgb(var(--border))]/50 bg-[rgb(var(--card))]/40 flex items-center justify-between group hover:border-[var(--accent-primary)]/50 transition-all">
                           <div className="flex-1 min-w-0 pr-4">
                              <div className="flex items-center gap-2 mb-1">
                                 <h4 className="font-bold text-slate-100 text-sm">{key.data.name}</h4>
                                 <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded ${key.data.environment === 'producao' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                                    {key.data.environment}
                                 </span>
                              </div>
                              <p className="text-[10px] font-mono text-slate-500 truncate">Token: {key.data.token.substring(0, 15)}******************</p>
                           </div>
                           <div className="flex items-center gap-2">
                              <button onClick={() => handleCopy(key.data.token)} className="p-2 text-slate-400 hover:text-white bg-[rgb(var(--muted))] rounded-lg transition-colors">
                                 <Copy className="w-4 h-4" />
                              </button>
                              <button onClick={async () => { if(confirm('Revogar esta chave?')) await deleteRecord(key.id); }} className="p-2 text-slate-400 hover:text-red-500 bg-red-500/10 rounded-lg transition-colors">
                                 <Trash2 className="w-4 h-4" />
                              </button>
                           </div>
                        </div>
                     ))}
                  </div>
               )}
            </div>

            <div className="glass-card p-6">
               <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
                  <Code2 className="w-4 h-4" /> Guia de Integração Rápida
               </h3>
               
               <div className="bg-slate-950 rounded-xl p-4 border border-slate-900 font-mono text-[11px] leading-relaxed relative group">
                  <span className="absolute top-3 right-3 text-emerald-500 opacity-50 uppercase text-[9px] font-black">Bash / cURL</span>
                  <p className="text-emerald-500">curl --request GET \</p>
                  <p className="text-emerald-500">&nbsp;&nbsp;--url https://api.fluxio.io/v1/segments/records \</p>
                  <p className="text-emerald-500">&nbsp;&nbsp;--header 'Authorization: Bearer <span className="text-emerald-300">CHAVE_API_GERADA</span>' \</p>
                  <p className="text-emerald-500">&nbsp;&nbsp;--header 'Content-Type: application/json'</p>
               </div>

               <div className="mt-6 p-4 rounded-xl bg-blue-500/5 border border-blue-500/10 flex items-start gap-4">
                  <HelpCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                     <p className="text-xs font-bold text-blue-200 mb-1">Precisa de ajuda com Webhooks?</p>
                     <p className="text-[10px] text-blue-400 leading-normal">Configure eventos de disparo em tempo real na nossa Central do Desenvolvedor para automatizar fluxos complexos em segundos.</p>
                  </div>
               </div>
            </div>
         </div>

         {/* Painel Lateral Status */}
         <div className="space-y-6">
            <div className="glass-card p-6 flex flex-col bg-slate-900/40">
               <div className="flex items-center gap-3 mb-8">
                  <ShieldCheck className="w-6 h-6 text-emerald-500" />
                  <h3 className="text-lg font-black uppercase text-slate-100">Status API</h3>
               </div>

               <div className="space-y-6">
                  <div className="flex items-center justify-between">
                     <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Uptime (30d)</span>
                     <span className="text-xs font-black text-emerald-400">99.98%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden flex gap-0.5">
                     {Array.from({length: 40}).map((_, i) => (
                        <div key={i} className={`flex-1 h-full ${i === 24 || i === 35 ? 'bg-amber-500/50' : 'bg-emerald-500'}`} />
                     ))}
                  </div>

                  <div className="pt-4 space-y-4">
                     <div className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <p className="text-[10px] font-bold text-slate-400">Public API: <span className="text-slate-100 italic">Operacional</span></p>
                     </div>
                     <div className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <p className="text-[10px] font-bold text-slate-400">Webhooks Engine: <span className="text-slate-100 italic">Operacional</span></p>
                     </div>
                     <div className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <p className="text-[10px] font-bold text-slate-400">Authentication: <span className="text-slate-100 italic">Operacional</span></p>
                     </div>
                  </div>
               </div>

               <button className="mt-12 w-full py-3 border border-slate-700 hover:border-slate-500 bg-slate-800/50 hover:bg-slate-800 rounded-xl text-[10px] font-black uppercase text-slate-400 tracking-widest transition-all">
                  Documentação Completa
               </button>
            </div>
         </div>

      </div>

      <AnimatePresence>
        {showModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-[rgb(var(--card))] border border-[rgb(var(--border))] rounded-2xl shadow-2xl z-50 p-6">
              
              <h3 className="text-lg font-bold mb-4">Gerar Credenciais Externas</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Nome da Integração / App</label>
                  <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Ex: Integração CRM Hubspot, Script Automação..." />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Ambiente de Execução</label>
                  <select value={formData.environment} onChange={e => setFormData({ ...formData, environment: e.target.value as any })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                      <option value="producao">🚀 Produção (Dados Reais)</option>
                      <option value="sandbox">🧪 Sandbox (Ambiente de Teste)</option>
                  </select>
                </div>

                <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl">
                   <p className="text-[10px] font-bold text-amber-500 italic uppercase">Atenção:</p>
                   <p className="text-[10px] text-slate-400 mt-1">Nunca compartilhe sua chave de API publicamente. Ela concede acesso administrativo ao seu workspace e dados via programação.</p>
                </div>

                <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))] mt-2">
                  <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                    Cancelar
                  </button>
                  <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors">
                    Gerar Chave de Produção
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
