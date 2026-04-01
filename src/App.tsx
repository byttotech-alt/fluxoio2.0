import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { ProtectedRoute, PublicRoute } from '@/components/auth/RouteGuards';
import { MainLayout } from '@/components/layout/MainLayout';

// Auth
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';

// Onboarding
import OnboardingWizard from '@/pages/onboarding/OnboardingWizard';

// Modules
import Dashboard from '@/pages/dashboard/Dashboard';
import FinancialPage from '@/pages/financial/FinancialPage';
import InventoryPage from '@/pages/inventory/InventoryPage';
import CRMPage from '@/pages/crm/CRMPage';
import ProposalsPage from '@/pages/crm/ProposalsPage';
import GoalsPage from '@/pages/crm/GoalsPage';
import CalendarPage from '@/pages/calendar/CalendarPage';
import ClientsPage from '@/pages/clients/ClientsPage';
import TeamPage from '@/pages/team/TeamPage';
import AnalyticsPage from '@/pages/analytics/AnalyticsPage';
import WikiPage from '@/pages/wiki/WikiPage';
import SettingsPage from '@/pages/settings/SettingsPage';
import * as SegmentPages from '@/pages/segments';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/auth/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/auth/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />

          {/* Onboarding */}
          <Route path="/onboarding" element={<ProtectedRoute><OnboardingWizard /></ProtectedRoute>} />

          {/* Protected Routes with Layout */}
          <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="crm" element={<CRMPage />} />
            <Route path="financial" element={<FinancialPage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="clients" element={<ClientsPage />} />
            <Route path="team" element={<TeamPage />} />
            <Route path="proposals" element={<ProposalsPage />} />
            <Route path="goals" element={<GoalsPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="wiki" element={<WikiPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="settings/:tab" element={<SettingsPage />} />

            {/* Dynamic Segments */}
            <Route path="segments/confeitaria/cardapio" element={<SegmentPages.ConfeitariaCardapioPage />} />
            <Route path="segments/confeitaria/encomendas" element={<SegmentPages.ConfeitariaEncomendasPage />} />
            <Route path="segments/confeitaria/producao" element={<SegmentPages.ConfeitariaProducaoPage />} />
            <Route path="segments/confeitaria/delivery" element={<SegmentPages.ConfeitariaDeliveryPage />} />
            
            <Route path="segments/clinica/especialidades" element={<SegmentPages.ClinicaEspecialidadesPage />} />
            <Route path="segments/clinica/convenios" element={<SegmentPages.ClinicaConveniosPage />} />
            <Route path="segments/clinica/prontuario" element={<SegmentPages.ClinicaProntuarioPage />} />
            <Route path="segments/clinica/agendamento" element={<SegmentPages.ClinicaAgendamentoPage />} />
            
            <Route path="segments/beleza/servicos" element={<SegmentPages.BelezaServicosPage />} />
            <Route path="segments/beleza/profissionais" element={<SegmentPages.BelezaProfissionaisPage />} />
            <Route path="segments/beleza/comissoes" element={<SegmentPages.BelezaComissoesPage />} />
            <Route path="segments/beleza/fidelidade" element={<SegmentPages.BelezaFidelidadePage />} />
            
            <Route path="segments/construcao/obras" element={<SegmentPages.ConstrucaoObrasPage />} />
            <Route path="segments/construcao/equipes" element={<SegmentPages.ConstrucaoEquipesPage />} />
            <Route path="segments/construcao/orcamentos" element={<SegmentPages.ConstrucaoOrcamentosPage />} />
            <Route path="segments/construcao/materiais" element={<SegmentPages.ConstrucaoMateriaisPage />} />
            
            <Route path="segments/varejo/produtos" element={<SegmentPages.VarejoProdutosPage />} />
            <Route path="segments/varejo/pdv" element={<SegmentPages.VarejoPdvPage />} />
            <Route path="segments/varejo/promocoes" element={<SegmentPages.VarejoPromocoesPage />} />
            <Route path="segments/varejo/fornecedores" element={<SegmentPages.VarejoFornecedoresPage />} />
            
            <Route path="segments/educacao/turmas" element={<SegmentPages.EducacaoTurmasPage />} />
            <Route path="segments/educacao/alunos" element={<SegmentPages.EducacaoAlunosPage />} />
            <Route path="segments/educacao/grade" element={<SegmentPages.EducacaoGradePage />} />
            <Route path="segments/educacao/material" element={<SegmentPages.EducacaoMaterialPage />} />
            
            <Route path="segments/empresarial/departamentos" element={<SegmentPages.EmpresarialDepartamentosPage />} />
            <Route path="segments/empresarial/colaboradores" element={<SegmentPages.EmpresarialColaboradoresPage />} />
            <Route path="segments/empresarial/contratos" element={<SegmentPages.EmpresarialContratosPage />} />
            <Route path="segments/empresarial/relatorios" element={<SegmentPages.EmpresarialRelatoriosPage />} />
            
            <Route path="segments/multissegmento/workspaces" element={<SegmentPages.MultissegmentoWorkspacesPage />} />
            <Route path="segments/multissegmento/permissoes" element={<SegmentPages.MultissegmentoPermissoesPage />} />
            <Route path="segments/multissegmento/branding" element={<SegmentPages.MultissegmentoBrandingPage />} />
            <Route path="segments/multissegmento/api" element={<SegmentPages.MultissegmentoApiPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/auth/login" replace />} />
        </Routes>
      </BrowserRouter>

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'rgb(var(--card))',
            color: 'rgb(var(--foreground))',
            border: '1px solid rgb(var(--border))',
            borderRadius: '14px',
          },
        }}
      />
    </QueryClientProvider>
  );
}
