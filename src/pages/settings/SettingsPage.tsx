import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Building2, User, Layers, CreditCard, Puzzle, Bell, Palette,
  Key, Shield, Database, ChevronRight, Upload, Moon, Sun,
} from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { SEGMENT_THEMES, applySegmentTheme } from '@/lib/themes';
import { isFeatureAvailable, getPlanLimits } from '@/lib/planUtils';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const tabs = [
  { id: 'company', label: 'Empresa', icon: Building2 },
  { id: 'profile', label: 'Meu Perfil', icon: User },
  { id: 'segments', label: 'Segmentos', icon: Layers },
  { id: 'billing', label: 'Planos', icon: CreditCard },
  { id: 'integrations', label: 'Integrações', icon: Puzzle },
  { id: 'notifications', label: 'Notificações', icon: Bell },
  { id: 'appearance', label: 'Aparência', icon: Palette },
  { id: 'api', label: 'API Keys', icon: Key },
  { id: 'audit', label: 'Auditoria', icon: Shield },
  { id: 'backup', label: 'Backup', icon: Database },
];

const predefinedColors = [
  '#6C63FF', '#F472B6', '#06B6D4', '#A855F7',
  '#F59E0B', '#10B981', '#3B82F6', '#EC4899',
];

const integrations = [
  { name: 'WhatsApp Business', desc: 'Mensagens automáticas e suporte', connected: true, icon: '💬' },
  { name: 'Mercado Pago', desc: 'Pagamentos e cobranças', connected: false, icon: '💳' },
  { name: 'Google Calendar', desc: 'Sincronizar agenda', connected: true, icon: '📅' },
  { name: 'Instagram', desc: 'Feed e mensagens', connected: false, icon: '📸' },
  { name: 'iFood', desc: 'Pedidos e cardápio', connected: false, icon: '🍔' },
];

export default function SettingsPage() {
  const { accentPrimary, mode, toggleMode, setAccentColors, segments, setSegments, activeSegment, setActiveSegment } = useThemeStore();
  const { user } = useAuth();
  const { profile, updateProfile, uploadLogo } = useProfile(user?.id);
  const [activeTab, setActiveTab] = useState('company');
  const logoInputRef = useRef<HTMLInputElement>(null);
  const DEFAULT_LOGO_URL = "https://cdn.discordapp.com/attachments/1391604221576609865/1489085642154446898/Logo_abstrato_com_brilho_e_gradientes.png?ex=69cf2292&is=69cdd112&hm=647798dd9deb74834d9c124b5bfcaf8c5f45057b4b93d631c2398a8a59d647c1";

  // Form states
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    company_name: '',
    cnpj: '',
    phone: '',
    address: '',
    full_name: '',
  });

  // Sync profile to formData
  useEffect(() => {
    if (profile) {
      setFormData({
        company_name: profile.company_name || '',
        cnpj: profile.cnpj || '',
        phone: profile.phone || '',
        address: profile.address || '',
        full_name: profile.full_name || '',
      });
    }
  }, [profile]);

  const handleSaveCompany = async () => {
    if (!profile) return;
    setIsSaving(true);
    try {
      await updateProfile.mutateAsync({
        company_name: formData.company_name,
        cnpj: formData.cnpj,
        phone: formData.phone,
        address: formData.address,
      });
      toast.success('Salvo com sucesso!');
    } catch (e) {
      toast.error('Erro ao salvar');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSegmentToggle = async (segId: string) => {
    if (!profile) return;
    const isActive = segments.includes(segId);

    // Save current states for potential rollback
    const prevSegments = [...segments];
    const prevActive = activeSegment;
    const prevAccentPrimary = useThemeStore.getState().accentPrimary;
    const prevAccentSecondary = useThemeStore.getState().accentSecondary;

    // 1. Update segments list
    const newSegments = isActive
      ? segments.filter(s => s !== segId)
      : [...segments, segId];

    // Ensure at least one segment
    const finalSegments = newSegments.length > 0 ? newSegments : ['empresarial'];

    try {
      // 1. Update in-place
      setSegments(finalSegments);

      // 2. Set as active segment
      setActiveSegment(segId);

      // 3. Change colors immediately
      const theme = SEGMENT_THEMES[segId] || SEGMENT_THEMES.empresarial;
      setAccentColors(theme.primaryColor, theme.secondaryColor);
      applySegmentTheme(segId);

      // 4. Update Profile in Supabase
      await updateProfile.mutateAsync({
        segments: finalSegments
      });

      toast.success(`Segmento ${isActive ? 'desativado' : 'ativado'}!`);
    } catch (e) {
      // 5. Rollback on failure
      setSegments(prevSegments);
      setActiveSegment(prevActive);
      setAccentColors(prevAccentPrimary, prevAccentSecondary);
      applySegmentTheme(prevActive);
      toast.error('Erro ao atualizar segmento. Revertendo...');
    }
  };

  const handleSetDefaultLogo = async () => {
    if (!profile) return;
    try {
      toast.loading('Configurando logo oficial...', { id: 'logo-update' });
      await updateProfile.mutateAsync({ logo_url: DEFAULT_LOGO_URL });
      toast.success('Logo oficial configurado!', { id: 'logo-update' });
    } catch (e) {
      toast.error('Erro ao configurar logo');
    }
  };

  const handlePlanChange = async (planName: string) => {
    if (!profile) return;
    try {
      toast.loading(`Alterando para plano ${planName}...`, { id: 'plan-update' });
      await updateProfile.mutateAsync({ plan: planName.toLowerCase() });
      toast.success(`Plano alterado para ${planName}!`, { id: 'plan-update' });
    } catch (e) {
      toast.error('Erro ao alterar plano');
    }
  };

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;

    try {
      toast.loading('Fazendo upload do logo...', { id: 'logo-upload' });
      await uploadLogo.mutateAsync(file);
      toast.success('Logo atualizado com sucesso!', { id: 'logo-upload' });
    } catch (error) {
      console.error('Error uploading logo:', error);
      toast.error('Erro ao fazer upload do logo', { id: 'logo-upload' });
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-6 min-h-[calc(100vh-8rem)]">
      {/* Left: Tabs */}
      <div className="w-56 flex-shrink-0">
        <h1 className="text-2xl font-bold mb-6">Configurações</h1>
        <nav className="space-y-0.5">
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all text-left ${isActive ? 'font-semibold text-white' : 'text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))] hover:bg-[rgb(var(--muted))]'
                  }`}
                style={isActive ? { background: accentPrimary } : {}}>
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Right: Content */}
      <div className="flex-1 max-w-2xl">
        {activeTab === 'company' && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h2 className="text-lg font-bold">Perfil da Empresa</h2>
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center gap-4 mb-6">
                <div 
                  className="w-20 h-20 rounded-2xl flex items-center justify-center overflow-hidden border border-[rgb(var(--border))] bg-white"
                >
                  {(profile?.logo_url || DEFAULT_LOGO_URL) ? (
                    <img 
                      src={profile?.logo_url || DEFAULT_LOGO_URL} 
                      alt="Logo" 
                      className="w-full h-full object-contain" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center accent-gradient text-white text-3xl font-bold">
                      {formData.company_name?.[0] || 'F'}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold">{formData.company_name || 'Minha Empresa'}</h3>
                  <input
                    type="file"
                    ref={logoInputRef}
                    onChange={handleLogoChange}
                    accept="image/*"
                    className="hidden"
                  />
                  <div className="flex gap-4">
                    <button
                      onClick={() => logoInputRef.current?.click()}
                      className="text-xs mt-1 hover:underline"
                      style={{ color: accentPrimary }}
                    >
                      Alterar logo
                    </button>
                    {!profile?.logo_url && (
                      <button 
                        onClick={handleSetDefaultLogo}
                        className="text-xs mt-1 hover:underline opacity-70" 
                        style={{ color: accentPrimary }}
                      >
                        Usar logo oficial
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Nome da empresa</label>
                <input
                  value={formData.company_name}
                  onChange={e => setFormData(prev => ({ ...prev, company_name: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">CNPJ</label>
                  <input
                    value={formData.cnpj}
                    onChange={e => setFormData(prev => ({ ...prev, cnpj: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Telefone</label>
                  <input
                    value={formData.phone}
                    onChange={e => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Endereço</label>
                <input
                  value={formData.address}
                  onChange={e => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                />
              </div>
              <button
                onClick={handleSaveCompany}
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isSaving ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === 'profile' && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h2 className="text-lg font-bold">Meu Perfil</h2>
            <div className="glass-card p-6 space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Nome completo</label>
                <input
                  value={formData.full_name}
                  onChange={e => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">E-mail</label>
                <input value={user?.email || ''} disabled className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--muted))] text-sm opacity-60" /></div>
              <button
                onClick={handleSaveCompany}
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isSaving ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === 'segments' && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Segmentos Ativos</h2>
                <p className="text-xs text-[rgb(var(--muted-foreground))]">
                  {profile?.plan === 'free' 
                    ? 'Seu segmento principal foi definido no cadastro e é exclusivo para o plano Pro.' 
                    : 'Gerencie as áreas de atuação da sua empresa.'}
                </p>
              </div>
              {profile?.plan === 'free' && (
                <button 
                  onClick={() => setActiveTab('billing')}
                  className="text-[10px] font-bold px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/20 hover:bg-amber-500/20 transition-colors"
                >
                  Upgrade para Pro
                </button>
              )}
            </div>
            <div className={`space-y-3 ${profile?.plan === 'free' ? 'opacity-70 pointer-events-none' : ''}`}>
              {Object.values(SEGMENT_THEMES).map(seg => {
                const isActive = segments.includes(seg.id);
                return (
                  <div key={seg.id} className="glass-card p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{seg.emoji}</span>
                      <div>
                        <p className="font-semibold text-sm">{seg.name}</p>
                        <p className="text-xs text-[rgb(var(--muted-foreground))]">{seg.description}</p>
                      </div>
                    </div>
                    <button onClick={() => profile?.plan !== 'free' && handleSegmentToggle(seg.id)}
                      disabled={profile?.plan === 'free'}
                      className={`w-12 h-6 rounded-full transition-all relative ${isActive ? '' : 'bg-[rgb(var(--muted))]'} ${profile?.plan === 'free' ? 'cursor-not-allowed' : ''}`}
                      style={isActive ? { background: seg.primaryColor } : {}}>
                      <div className={`w-5 h-5 bg-[rgb(var(--card))] rounded-full absolute top-0.5 transition-all shadow ${isActive ? 'left-6' : 'left-0.5'}`} />
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {activeTab === 'appearance' && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h2 className="text-lg font-bold">Aparência</h2>
            <div className="glass-card p-6 space-y-6">
              <div>
                <label className="text-sm font-medium mb-3 block">Tema</label>
                <div className="flex gap-3">
                  <button onClick={() => { if (mode === 'dark') toggleMode(); }}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all ${mode === 'light' ? 'border-2' : 'border-[rgb(var(--border))]'}`}
                    style={mode === 'light' ? { borderColor: accentPrimary } : {}}>
                    <Sun className="w-5 h-5" /> Claro
                  </button>
                  <button onClick={() => { if (mode === 'light') toggleMode(); }}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all ${mode === 'dark' ? 'border-2' : 'border-[rgb(var(--border))]'}`}
                    style={mode === 'dark' ? { borderColor: accentPrimary } : {}}>
                    <Moon className="w-5 h-5" /> Escuro
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-3 block">Cor principal</label>
                <div className="flex items-center gap-3 flex-wrap">
                  {predefinedColors.map(color => (
                    <button key={color} onClick={() => setAccentColors(color, color)}
                      className={`w-10 h-10 rounded-xl transition-all ${accentPrimary === color ? 'ring-2 ring-offset-2 ring-offset-[rgb(var(--background))] scale-110' : 'hover:scale-105'}`}
                      style={{ backgroundColor: color }} />
                  ))}
                  <input type="color" value={accentPrimary} onChange={e => setAccentColors(e.target.value, e.target.value)}
                    className="w-10 h-10 rounded-xl cursor-pointer border-0 p-0" />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ... remaining tabs (integrations, billing, notifications, etc.) keep consistent style */}
        {activeTab === 'integrations' && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Integrações</h2>
                <p className="text-xs text-[rgb(var(--muted-foreground))]">
                  Conecte o Fluxio com suas ferramentas favoritas.
                </p>
              </div>
              {profile?.plan === 'free' && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <Shield size={12} className="text-amber-500" />
                  <span className="text-[10px] font-bold text-amber-500 uppercase">Recurso Pro</span>
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { id: 'whatsapp', name: 'WhatsApp API', desc: 'Envio automático de mensagens.', emoji: '💬', color: '#10B981' },
                { id: 'mercadopago', name: 'Mercado Pago', desc: 'Receba via PIX e Cartão.', emoji: '💳', color: '#3B82F6' },
                { id: 'google', name: 'Google Agenda', desc: 'Sincronize agendamentos.', emoji: '📅', color: '#EA4335' },
                { id: 'zapier', name: 'Zapier', desc: 'Automação com 5000+ apps.', emoji: '⚡', color: '#FF4A00' },
              ].map(int => (
                <div key={int.id} className="glass-card p-5 relative overflow-hidden group">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl"
                      style={{ backgroundColor: `${int.color}15` }}>
                      {int.emoji}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{int.name}</p>
                      <p className="text-[10px] text-[rgb(var(--muted-foreground))]">{int.desc}</p>
                    </div>
                  </div>
                  <button 
                    disabled={profile?.plan === 'free'}
                    className={`w-full py-2 rounded-lg text-xs font-bold transition-all ${
                    profile?.plan === 'free'
                      ? 'bg-[rgb(var(--muted))] text-slate-500 cursor-not-allowed opacity-50'
                      : 'accent-gradient text-white hover:opacity-90'
                    }`}
                  >
                    {profile?.plan === 'free' ? 'Bloqueado' : 'Conectar'}
                  </button>
                  {profile?.plan === 'free' && (
                    <div className="absolute top-2 right-2">
                       <Shield size={12} className="text-amber-500/30" />
                    </div>
                  )}
                </div>
              ))}
            </div>
            {profile?.plan === 'free' && (
              <div className="glass-card p-6 bg-amber-500/5 border-amber-500/10 text-center">
                <p className="text-sm font-medium mb-3">Libere todas as integrações</p>
                <button 
                  onClick={() => setActiveTab('billing')}
                  className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold accent-gradient shadow-lg"
                >
                  Fazer Upgrade para Pro
                </button>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'billing' && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h2 className="text-lg font-bold">Planos & Faturamento</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { name: 'Essencial', price: 'R$ 0', features: ['3 usuários', '100 clientes', '1 segmento', 'Dashboard básico'] },
                { name: 'Pro Business', price: 'R$ 197/mês', features: ['10 usuários', 'Ilimitado', 'Todos segmentos', 'BI avançado', 'Integrações'], popular: true },
                { name: 'Enterprise Elite', price: 'R$ 497/mês', features: ['Ilimitado', 'API dedicada', 'SLA', 'Suporte premium', 'White-label'] },
              ].map(plan => (
                <div key={plan.name} className={`glass-card p-6 ${plan.popular ? 'ring-2' : ''}`}
                  style={plan.popular ? { '--tw-ring-color': accentPrimary } as React.CSSProperties : {}}>
                  {plan.popular && (
                    <span className="text-[10px] font-bold px-3 py-1 rounded-full text-white mb-3 inline-block accent-gradient">
                      Mais Popular
                    </span>
                  )}
                  <h3 className="text-lg font-bold">{plan.name}</h3>
                  <p className="text-2xl font-bold mt-2 mb-4">{plan.price}</p>
                  <ul className="space-y-2 mb-6">
                    {plan.features.map(f => (
                      <li key={f} className="text-sm flex items-center gap-2">
                        <div className="w-4 h-4 rounded-full flex items-center justify-center text-white text-[8px]"
                          style={{ background: accentPrimary }}>✓</div>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button 
                    onClick={() => handlePlanChange(plan.name)}
                    className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-opacity ${plan.popular ? 'text-white accent-gradient hover:opacity-90' : 'border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))]'
                    }`}>{profile?.plan === plan.name.toLowerCase() ? 'Plano Atual' : 'Escolher'}</button>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'notifications' && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h2 className="text-lg font-bold">Notificações</h2>
            <div className="glass-card p-6 space-y-4">
              {['E-mail', 'Push', 'In-App'].map(channel => (
                <div key={channel} className="flex items-center justify-between py-3 border-b border-[rgb(var(--border))]/50 last:border-0">
                  <div>
                    <p className="font-medium text-sm">{channel}</p>
                    <p className="text-xs text-[rgb(var(--muted-foreground))]">Receber notificações via {channel.toLowerCase()}</p>
                  </div>
                  <button className="w-12 h-6 rounded-full transition-all relative" style={{ background: accentPrimary }}>
                    <div className="w-5 h-5 bg-[rgb(var(--card))] rounded-full absolute top-0.5 left-6 shadow" />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {['api', 'audit', 'backup'].includes(activeTab) && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h2 className="text-lg font-bold">{tabs.find(t => t.id === activeTab)?.label}</h2>
            <div className="glass-card p-8 text-center">
              <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: `${accentPrimary}15` }}>
                {activeTab === 'api' && <Key className="w-8 h-8" style={{ color: accentPrimary }} />}
                {activeTab === 'audit' && <Shield className="w-8 h-8" style={{ color: accentPrimary }} />}
                {activeTab === 'backup' && <Database className="w-8 h-8" style={{ color: accentPrimary }} />}
              </div>
              <h3 className="font-semibold text-lg mb-2">
                {activeTab === 'api' ? 'API Keys' : activeTab === 'audit' ? 'Log de Auditoria' : 'Backup de Dados'}
              </h3>
              <p className="text-sm text-[rgb(var(--muted-foreground))] mb-4">
                {activeTab === 'api' ? 'Gerencie suas chaves de API para integrações externas.' : activeTab === 'audit' ? 'Visualize todas as ações realizadas no sistema.' : 'Exporte todos os dados da sua conta em JSON.'}
              </p>
              <button className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
                {activeTab === 'api' ? 'Gerar Nova Chave' : activeTab === 'audit' ? 'Ver Logs' : 'Exportar Dados'}
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
