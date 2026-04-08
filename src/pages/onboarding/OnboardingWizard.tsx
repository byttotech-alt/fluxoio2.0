import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Layers, Users, Palette, Check, ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useThemeStore } from '@/store';
import { SEGMENT_THEMES, applySegmentTheme } from '@/lib/themes';
import { toast } from 'sonner';

const steps = [
  { id: 1, title: 'Empresa', icon: Building2, description: 'Informações da empresa' },
  { id: 2, title: 'Segmento', icon: Layers, description: 'Área de atuação' },
  { id: 3, title: 'Equipe', icon: Users, description: 'Sua equipe' },
  { id: 4, title: 'Personalizar', icon: Palette, description: 'Aparência' },
];

const DRAFT_KEY = 'fluxio-onboarding-draft';

interface OnboardingData {
  companyName: string;
  cnpj: string;
  phone: string;
  cep: string;
  address: string;
  segments: string[];
  teamSize: number;
  invites: string[];
  accentColor: string;
  theme: 'light' | 'dark';
  displayName: string;
}

const predefinedColors = [
  '#6C63FF', '#F472B6', '#06B6D4', '#A855F7',
  '#F59E0B', '#10B981', '#3B82F6', '#EC4899',
];

export default function OnboardingWizard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { updateProfile } = useProfile(user?.id);
  const { setAccentColors, setSegments, setMode, accentPrimary } = useThemeStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [data, setData] = useState<OnboardingData>(() => {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (saved) return JSON.parse(saved);
    return {
      companyName: '', cnpj: '', phone: '', cep: '', address: '',
      segments: [], teamSize: 5, invites: [], accentColor: '#6C63FF',
      theme: 'dark', displayName: 'Fluxio',
    };
  });

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
  }, [data]);

  const update = (partial: Partial<OnboardingData>) => setData(prev => ({ ...prev, ...partial }));

  const toggleSegment = (id: string) => {
    const isSelected = data.segments.includes(id);
    // On Free plan (onboarding), we only allow 1 segment. 
    // Clicking a new one REPLACES the current one.
    const segments = isSelected ? [] : [id];
    
    update({ segments });
    
    if (segments.length > 0) {
      const theme = SEGMENT_THEMES[id];
      if (theme) {
        setAccentColors(theme.primaryColor, theme.secondaryColor);
        applySegmentTheme(id);
      }
    }
  };

  const fetchCep = async (cep: string) => {
    const cleaned = cep.replace(/\D/g, '');
    if (cleaned.length !== 8) return;
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cleaned}/json/`);
      const json = await res.json();
      if (!json.erro) {
        update({ address: `${json.logradouro}, ${json.bairro}, ${json.localidade} - ${json.uf}` });
      }
    } catch { /* ignore */ }
  };

  const handleFinish = async () => {
    setIsSubmitting(true);
    try {
      const seg = data.segments.length > 0 ? data.segments : ['empresarial'];
      await updateProfile.mutateAsync({
        company_name: data.companyName,
        cnpj: data.cnpj,
        phone: data.phone,
        address: data.address,
        segments: seg,
        accent_color: data.accentColor,
        theme: data.theme,
        onboarding_completed: true,
        trial_ends_at: new Date(Date.now() + 14 * 86400000).toISOString(),
      });
      setSegments(seg);
      localStorage.removeItem(DRAFT_KEY);
      toast.success('Bem-vindo ao Fluxio! 🎉');
      navigate('/dashboard');
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'Erro desconhecido';
      toast.error('Erro ao salvar', { description: errorMessage });
    }
    setIsSubmitting(false);
  };

  const next = () => { if (currentStep < 4) setCurrentStep(s => s + 1); };
  const prev = () => { if (currentStep > 1) setCurrentStep(s => s - 1); };

  return (
    <div className="min-h-screen bg-[rgb(var(--background))] flex">
      {/* Left: Steps indicator */}
      <div className="hidden md:flex w-72 sidebar-gradient flex-col p-6 border-r border-white/5">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center accent-gradient">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold accent-text">Fluxio</span>
        </div>

        <div className="space-y-2 flex-1">
          {steps.map((step) => (
            <div key={step.id} className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                currentStep >= step.id
                  ? 'text-white'
                  : 'bg-[rgb(var(--card))]/5 text-slate-500'
              }`}
                style={currentStep >= step.id ? { background: `linear-gradient(135deg, ${accentPrimary}, var(--accent-secondary))` } : {}}
              >
                {currentStep > step.id ? <Check className="w-5 h-5" /> : <step.icon className="w-5 h-5" />}
              </div>
              <div>
                <p className={`text-sm font-medium ${currentStep >= step.id ? 'text-white' : 'text-slate-500'}`}>
                  {step.title}
                </p>
                <p className="text-xs text-slate-500">{step.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="mt-auto">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Progresso</span>
            <span>{Math.round((currentStep / 4) * 100)}%</span>
          </div>
          <div className="w-full h-2 bg-[rgb(var(--card))]/5 rounded-full overflow-hidden">
            <motion.div
              animate={{ width: `${(currentStep / 4) * 100}%` }}
              className="h-full rounded-full accent-gradient"
            />
          </div>
        </div>
      </div>

      {/* Right: Step content */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-2xl">
          {/* Mobile progress */}
          <div className="md:hidden mb-8">
            <div className="flex items-center gap-2 mb-2">
              {steps.map(s => (
                <div key={s.id} className={`flex-1 h-1 rounded-full ${currentStep >= s.id ? 'accent-gradient' : 'bg-[rgb(var(--muted))]'}`} />
              ))}
            </div>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">Etapa {currentStep} de 4</p>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              {/* Step 1: Company */}
              {currentStep === 1 && (
                <div>
                  <h2 className="text-2xl font-bold mb-2">Informações da Empresa</h2>
                  <p className="text-[rgb(var(--muted-foreground))] mb-8">Conte-nos sobre sua empresa.</p>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">Nome da empresa</label>
                      <input value={data.companyName} onChange={e => update({ companyName: e.target.value })}
                        placeholder="Minha Empresa LTDA" className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium mb-1.5 block">CNPJ/CPF</label>
                        <input value={data.cnpj} onChange={e => update({ cnpj: e.target.value })}
                          placeholder="00.000.000/0001-00" className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-1.5 block">Telefone</label>
                        <input value={data.phone} onChange={e => update({ phone: e.target.value })}
                          placeholder="(11) 99999-9999" className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm font-medium mb-1.5 block">CEP</label>
                        <input value={data.cep} onChange={e => { update({ cep: e.target.value }); fetchCep(e.target.value); }}
                          placeholder="00000-000" className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                      </div>
                      <div className="col-span-2">
                        <label className="text-sm font-medium mb-1.5 block">Endereço</label>
                        <input value={data.address} onChange={e => update({ address: e.target.value })}
                          placeholder="Preenchido via CEP" className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Segments */}
              {currentStep === 2 && (
                <div>
                  <h2 className="text-2xl font-bold mb-2">Segmento de Atuação</h2>
                  <p className="text-[rgb(var(--muted-foreground))] mb-8">
                    Selecione o segmento principal do seu negócio. 
                    <span className="block mt-1 text-[10px] font-bold text-amber-500 uppercase tracking-wider">
                      ⚠️ Atenção: Esta escolha é permanente no plano Free.
                    </span>
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.values(SEGMENT_THEMES).map(seg => {
                      const isSelected = data.segments.includes(seg.id);
                      const isMulti = seg.id === 'multissegmento';
                      return (
                        <motion.button
                          key={seg.id}
                          onClick={() => toggleSegment(seg.id)}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`relative p-4 rounded-2xl border text-left transition-all ${
                            isSelected
                              ? 'border-2 shadow-lg'
                              : 'border-[rgb(var(--border))] hover:border-[rgb(var(--muted-foreground))]'
                          }`}
                          style={isSelected ? {
                            borderColor: seg.primaryColor,
                            backgroundColor: `${seg.primaryColor}08`,
                          } : {}}
                        >
                          <div className="text-2xl mb-2">{seg.emoji}</div>
                          <h3 className="font-semibold text-sm mb-1">{seg.name}</h3>
                          <p className="text-xs text-[rgb(var(--muted-foreground))]">{seg.description}</p>
                          {isMulti && (
                            <span className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full text-white accent-gradient animate-gradient">
                              Full Access
                            </span>
                          )}
                          {isSelected && (
                            <div className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center"
                              style={{ background: seg.primaryColor }}>
                              <Check className="w-3 h-3 text-white" />
                            </div>
                          )}
                          <div className="text-[10px] mt-2 px-2 py-0.5 rounded-full inline-block"
                            style={{ backgroundColor: `${seg.primaryColor}15`, color: seg.primaryColor }}>
                            {seg.mood}
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 3: Team */}
              {currentStep === 3 && (
                <div>
                  <h2 className="text-2xl font-bold mb-2">Sua Equipe</h2>
                  <p className="text-[rgb(var(--muted-foreground))] mb-8">Configure o tamanho da sua equipe.</p>
                  <div className="space-y-8">
                    <div>
                      <label className="text-sm font-medium mb-4 block">
                        Quantidade de colaboradores: <span className="font-bold" style={{ color: accentPrimary }}>{data.teamSize}</span>
                      </label>
                      <input type="range" min={1} max={100} value={data.teamSize} onChange={e => update({ teamSize: Number(e.target.value) })}
                        className="w-full h-2 rounded-full appearance-none cursor-pointer"
                        style={{ accentColor: accentPrimary }} />
                      <div className="flex justify-between text-xs text-[rgb(var(--muted-foreground))] mt-1">
                        <span>1</span><span>25</span><span>50</span><span>75</span><span>100</span>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">Convidar por e-mail (opcional)</label>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {data.invites.map((email, i) => (
                          <span key={i} className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium"
                            style={{ backgroundColor: `${accentPrimary}15`, color: accentPrimary }}>
                            {email}
                            <button onClick={() => update({ invites: data.invites.filter((_, ii) => ii !== i) })}
                              className="hover:opacity-70">×</button>
                          </span>
                        ))}
                      </div>
                      <input
                        placeholder="email@exemplo.com (Enter para adicionar)"
                        className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            const v = (e.target as HTMLInputElement).value.trim();
                            if (v && v.includes('@')) { update({ invites: [...data.invites, v] }); (e.target as HTMLInputElement).value = ''; }
                          }
                        }}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-3 block">Cargos disponíveis</label>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { role: 'Admin', desc: 'Acesso total ao sistema', perm: 'Todas as permissões' },
                          { role: 'Gerente', desc: 'Gerencia equipes e relatórios', perm: 'Leitura + edição + relatórios' },
                          { role: 'Operacional', desc: 'Executa tarefas diárias', perm: 'Leitura + edição limitada' },
                          { role: 'Visualizador', desc: 'Apenas visualização', perm: 'Apenas leitura' },
                        ].map(item => (
                          <div key={item.role} className="p-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--card))]/50">
                            <p className="font-semibold text-sm">{item.role}</p>
                            <p className="text-xs text-[rgb(var(--muted-foreground))] mb-2">{item.desc}</p>
                            <p className="text-[10px] px-2 py-0.5 rounded-full inline-block"
                              style={{ backgroundColor: `${accentPrimary}15`, color: accentPrimary }}>
                              {item.perm}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Customize */}
              {currentStep === 4 && (
                <div>
                  <h2 className="text-2xl font-bold mb-2">Personalização</h2>
                  <p className="text-[rgb(var(--muted-foreground))] mb-8">Defina a aparência do seu Fluxio.</p>
                  <div className="space-y-6">
                    <div>
                      <label className="text-sm font-medium mb-3 block">Cor principal</label>
                      <div className="flex items-center gap-3 flex-wrap">
                        {predefinedColors.map(color => (
                          <button key={color} onClick={() => { update({ accentColor: color }); setAccentColors(color, color); }}
                            className={`w-10 h-10 rounded-xl transition-all ${data.accentColor === color ? 'ring-2 ring-offset-2 ring-offset-[rgb(var(--background))] scale-110' : 'hover:scale-105'}`}
                            style={{ backgroundColor: color }} />
                        ))}
                        <div className="relative">
                          <input type="color" value={data.accentColor}
                            onChange={e => { update({ accentColor: e.target.value }); setAccentColors(e.target.value, e.target.value); }}
                            className="w-10 h-10 rounded-xl cursor-pointer border-0 p-0" />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-3 block">Tema</label>
                      <div className="flex gap-3">
                        {(['light', 'dark'] as const).map(theme => (
                          <button key={theme} onClick={() => { update({ theme }); setMode(theme); }}
                            className={`flex-1 p-4 rounded-xl border transition-all ${data.theme === theme ? 'border-2' : 'border-[rgb(var(--border))]'}`}
                            style={data.theme === theme ? { borderColor: accentPrimary } : {}}>
                            <div className={`w-full h-20 rounded-lg mb-2 ${theme === 'dark' ? 'bg-[#0F1117]' : 'bg-[#F8FAFC]'}`}>
                              <div className="flex p-2 gap-2 h-full">
                                <div className={`w-8 rounded ${theme === 'dark' ? 'bg-[#1A1D2E]' : 'bg-[rgb(var(--border))]'}`} />
                                <div className="flex-1 space-y-1.5 pt-1">
                                  <div className={`h-2 w-3/4 rounded ${theme === 'dark' ? 'bg-[rgb(var(--card))]/10' : 'bg-[rgb(var(--border))]'}`} />
                                  <div className={`h-2 w-1/2 rounded ${theme === 'dark' ? 'bg-[rgb(var(--card))]/5' : 'bg-[rgb(var(--muted))]'}`} />
                                </div>
                              </div>
                            </div>
                            <p className="text-sm font-medium text-center">{theme === 'dark' ? '🌙 Escuro' : '☀️ Claro'}</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-1.5 block">Nome de exibição</label>
                      <input value={data.displayName} onChange={e => update({ displayName: e.target.value })}
                        placeholder="Fluxio" className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            <button onClick={prev} disabled={currentStep === 1}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))] hover:bg-[rgb(var(--muted))] transition-colors disabled:opacity-30">
              <ArrowLeft className="w-4 h-4" /> Voltar
            </button>
            {currentStep < 4 ? (
              <button onClick={next}
                disabled={currentStep === 2 && data.segments.length === 0}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity disabled:opacity-50">
                {currentStep === 2 && data.segments.length === 0 ? 'Escolha um segmento' : 'Próximo'} <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={handleFinish} disabled={isSubmitting}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity disabled:opacity-50">
                {isSubmitting ? 'Salvando...' : 'Finalizar'} <Check className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
