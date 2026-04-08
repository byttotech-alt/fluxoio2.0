import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Palette, Globe, Layout, Image as ImageIcon, CheckCircle2, Monitor, Smartphone, Tablet, Save } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type BrandingConfig = {
  appName: string;
  primaryColor: string;
  logoUrl: string;
  customDomain: string;
  faviconUrl: string;
};

export function MultissegmentoBrandingPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  
  const { records, isLoading, addRecord, updateRecord, isAdding, isUpdating } = useSegmentData<BrandingConfig>('multissegmento', 'branding', profile?.id);

  const [config, setConfig] = useState<BrandingConfig>({
    appName: 'Fluxio SaaS',
    primaryColor: '#6366f1',
    logoUrl: '',
    customDomain: '',
    faviconUrl: ''
  });

  const [configId, setConfigId] = useState<string | null>(null);

  useEffect(() => {
    if (records.length > 0) {
      setConfig(records[0].data);
      setConfigId(records[0].id);
    }
  }, [records]);

  const handleSave = async () => {
    try {
      if (configId) {
        await updateRecord({ id: configId, newData: config });
        toast.success('Identidade visual atualizada com sucesso!');
      } else {
        const res = await addRecord(config);
        setConfigId(res.id);
        toast.success('Branding configurado pela primeira vez!');
      }
    } catch (error) {
      toast.error('Erro ao salvar branding.');
    }
  };

  const isSaving = isAdding || isUpdating;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-5xl mx-auto pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Identidade Visual (White Label)</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Personalize a aparência da plataforma para seus clientes e parceiros</p>
        </div>
        <button 
          onClick={handleSave} 
          disabled={isLoading || isSaving}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-bold accent-gradient hover:opacity-90 transition-all disabled:opacity-50"
        >
          {isSaving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
          Salvar Branding
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Configurações de Identidade */}
        <div className="lg:col-span-2 space-y-6">
           <div className="glass-card p-6">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
                 <Palette className="w-4 h-4" /> Estética Fundamental
              </h3>
              
              <div className="space-y-6">
                 <div className="grid grid-cols-2 gap-6">
                    <div>
                       <label className="block text-xs font-bold text-slate-400 mb-2 uppercase">Nome da Aplicação</label>
                       <input value={config.appName} onChange={e => setConfig({...config, appName: e.target.value})}
                          className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] focus:ring-2 focus:ring-[var(--accent-primary)] focus:outline-none" 
                          placeholder="Ex: Minha Empresa SaaS" />
                    </div>
                    <div>
                       <label className="block text-xs font-bold text-slate-400 mb-2 uppercase">Cor Primária (Hex)</label>
                       <div className="flex gap-2">
                          <input type="color" value={config.primaryColor} onChange={e => setConfig({...config, primaryColor: e.target.value})}
                             className="w-12 h-12 rounded-xl bg-transparent border border-[rgb(var(--border))] cursor-pointer overflow-hidden p-0" />
                          <input value={config.primaryColor} onChange={e => setConfig({...config, primaryColor: e.target.value})}
                             className="flex-1 px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] focus:ring-2 focus:ring-[var(--accent-primary)] focus:outline-none font-mono text-sm uppercase" />
                       </div>
                    </div>
                 </div>

                 <div>
                    <label className="block text-xs font-bold text-slate-400 mb-2 uppercase">URL do Logotipo (PNG/SVG Transparente)</label>
                    <div className="flex gap-4">
                       <div className="w-12 h-12 rounded-xl bg-[rgb(var(--muted))] border border-[rgb(var(--border))] flex items-center justify-center shrink-0">
                          {config.logoUrl ? <img src={config.logoUrl} className="w-8 h-8 object-contain" /> : <ImageIcon className="w-5 h-5 text-slate-500" />}
                       </div>
                       <input value={config.logoUrl} onChange={e => setConfig({...config, logoUrl: e.target.value})}
                          className="flex-1 px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] focus:ring-2 focus:ring-[var(--accent-primary)] focus:outline-none text-xs" 
                          placeholder="Link da imagem..." />
                    </div>
                 </div>
              </div>
           </div>

           <div className="glass-card p-6">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
                 <Globe className="w-4 h-4" /> Domínio & Acesso
              </h3>
              
              <div className="space-y-6">
                 <div>
                    <label className="block text-xs font-bold text-slate-400 mb-2 uppercase">Domínio customizado (CNAME)</label>
                    <input value={config.customDomain} onChange={e => setConfig({...config, customDomain: e.target.value})}
                       className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] focus:ring-2 focus:ring-[var(--accent-primary)] focus:outline-none text-sm font-mono" 
                       placeholder="Ex: app.seudominio.com.br" />
                    <p className="text-[10px] text-slate-500 mt-2 italic px-1">
                       Atenção: Aponte seu registro CNAME para <strong className="text-[var(--accent-primary)]">cname.fluxio.io</strong> antes de ativar.
                    </p>
                 </div>
              </div>
           </div>
        </div>

        {/* Preview Device */}
        <div className="space-y-6">
           <div className="glass-card p-6 border-t-2" style={{ borderTopColor: config.primaryColor }}>
              <div className="flex items-center justify-between mb-6">
                 <h3 className="text-xs font-black uppercase text-slate-400">Live Preview</h3>
                 <div className="flex gap-2">
                    <Monitor className="w-3 h-3 text-slate-500" />
                    <Tablet className="w-3 h-3 text-slate-500" />
                    <Smartphone className="w-3 h-3 text-slate-500" />
                 </div>
              </div>

              <div className="rounded-xl border border-[rgb(var(--border))] overflow-hidden bg-slate-950 p-1">
                 <div className="bg-slate-900 rounded-lg p-4 min-h-[300px] flex flex-col">
                    <div className="flex items-center justify-between mb-8">
                       <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-md flex items-center justify-center overflow-hidden" style={{ backgroundColor: `${config.primaryColor}20` }}>
                             {config.logoUrl ? <img src={config.logoUrl} className="w-4 h-4 object-contain" /> : <div className="w-3 h-3 rounded-full" style={{ backgroundColor: config.primaryColor }} />}
                          </div>
                          <span className="text-[10px] font-black text-slate-200">{config.appName}</span>
                       </div>
                       <div className="flex gap-1">
                          <div className="w-4 h-1 bg-slate-800 rounded-full" />
                          <div className="w-4 h-1 bg-slate-800 rounded-full" />
                       </div>
                    </div>

                    <div className="space-y-3">
                       <div className="h-4 w-32 bg-slate-800 rounded-lg" />
                       <div className="h-2 w-full bg-slate-800/50 rounded-full" />
                       <div className="h-2 w-full bg-slate-800/50 rounded-full" />
                       <div className="h-2 w-2/3 bg-slate-800/50 rounded-full" />
                    </div>

                    <div className="mt-8">
                       <button className="w-full py-2.5 rounded-xl text-[10px] font-black text-white shadow-lg" style={{ backgroundColor: config.primaryColor, boxShadow: `0 4px 12px ${config.primaryColor}30` }}>
                          BOTÃO CALL-TO-ACTION
                       </button>
                    </div>

                    <div className="mt-auto pt-6 flex items-center justify-center gap-2">
                       <span className="text-[8px] font-bold text-slate-600">Secure by {config.appName}</span>
                       <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500" />
                    </div>
                 </div>
              </div>

              <div className="mt-6 p-4 rounded-xl bg-orange-500/5 border border-orange-500/20 text-[10px] text-orange-400">
                 <Layout className="w-4 h-4 mb-2" />
                 Para customizações avançadas de CSS, utilize o módulo de Injeção de Código na aba de Configurações do Desenvolvedor.
              </div>
           </div>
        </div>

      </div>
    </motion.div>
  );
}
