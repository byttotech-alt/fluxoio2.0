import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { canAddUser } from '@/lib/planUtils';

export function useTeam(profileId?: string, plan?: string | null) {
  const queryClient = useQueryClient();

  const { data: members = [], isLoading } = useQuery({
    queryKey: ['team', profileId],
    queryFn: async () => {
      if (!profileId) return [];
      const { data, error } = await supabase
        .from('team_members')
        .select('*')
        .eq('profile_id', profileId);
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!profileId,
  });

  const inviteMember = useMutation({
    mutationFn: async ({ email, role }: { email: string; role: string }) => {
      if (!profileId) throw new Error('Profile not found');
      
      // Enforce Plan Limits
      if (!canAddUser(members.length, plan)) {
        throw new Error(`Limite de usuários atingido para o plano ${plan || 'Free'}. Faça um upgrade para adicionar mais membros.`);
      }

      const { data, error } = await (supabase
        .from('team_members') as any)
        .insert([{
          profile_id: profileId,
          invited_email: email,
          role,
          status: 'invited',
        }]);

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team', profileId] });
      toast.success('Convite enviado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return {
    members,
    isLoading,
    inviteMember,
  };
}
