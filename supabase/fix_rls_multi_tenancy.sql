-- ========================================================
-- SCRIPT DE CORREÇÃO: PERMISSÕES DE EQUIPE (RLS)
-- Execute este script no SQL Editor do seu Dashboard Supabase
-- ========================================================

-- 1. Remover política antiga restritiva
DROP POLICY IF EXISTS "Users can manage own segment records" ON public.segment_records;

-- 2. Criar nova política que permite Colaboração de Equipe
CREATE POLICY "Team collaboration for segment_records" ON public.segment_records
  FOR ALL TO authenticated
  USING (
    profile_id = auth.uid() OR 
    profile_id IN (
      SELECT tm.profile_id 
      FROM public.team_members tm 
      WHERE tm.user_id = auth.uid()
    )
  )
  WITH CHECK (
    profile_id = auth.uid() OR 
    profile_id IN (
      SELECT tm.profile_id 
      FROM public.team_members tm 
      WHERE tm.user_id = auth.uid()
    )
  );

-- Se você tiver problemas em Contatos, Leads ou Agendamentos, use este padrão:

PRINT 'RLS para segment_records atualizado com sucesso!';
