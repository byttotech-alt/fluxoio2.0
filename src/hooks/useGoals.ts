import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export function useGoals(profileId?: string) {
  const queryClient = useQueryClient();

  const { data: goals = [], isLoading } = useQuery({
    queryKey: ['goals', profileId],
    queryFn: async () => {
      if (!profileId) return [];
      const { data, error } = await supabase
        .from('goals')
        .select('*')
        .eq('profile_id', profileId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!profileId,
  });

  const addGoal = useMutation({
    mutationFn: async (newGoal: { 
      title: string; 
      target_value: number; 
      current_value?: number; 
      unit?: string; 
      deadline?: string;
      key_results?: any[];
    }) => {
      if (!profileId) throw new Error('Profile not found');
      
      const { data, error } = await (supabase
        .from('goals') as any)
        .insert([{
          profile_id: profileId,
          title: newGoal.title,
          target_value: newGoal.target_value,
          current_value: newGoal.current_value || 0,
          unit: newGoal.unit || '',
          deadline: newGoal.deadline,
          status: 'active',
          key_results: newGoal.key_results || []
        }]);

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals', profileId] });
      toast.success('Meta criada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao criar meta: ' + error.message);
    },
  });

  const deleteGoal = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase
        .from('goals') as any)
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals', profileId] });
      toast.success('Meta removida com sucesso!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao remover meta: ' + error.message);
    },
  });

  const updateGoalProgress = useMutation({
    mutationFn: async ({ id, current_value, key_results }: { id: string; current_value?: number; key_results?: any[] }) => {
      const updates: any = {};
      if (current_value !== undefined) updates.current_value = current_value;
      if (key_results !== undefined) updates.key_results = key_results;

      const { error } = await (supabase
        .from('goals') as any)
        .update(updates)
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals', profileId] });
    },
  });

  return {
    goals,
    isLoading,
    addGoal,
    deleteGoal,
    updateGoalProgress
  };
}
