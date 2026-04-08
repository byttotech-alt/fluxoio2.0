import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export function useAppointments(profileId?: string) {
  const queryClient = useQueryClient();

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['appointments', profileId],
    queryFn: async () => {
      if (!profileId) return [];
      const { data, error } = await (supabase
        .from('appointments')
        .select(`
          *,
          contact:contacts(name)
        `)
        .eq('profile_id', profileId) as any);
      
      if (error) throw error;
      return (data || []).map((app: any) => ({
        ...app,
        clientName: app.contact?.name || 'Cliente Geral'
      }));
    },
    enabled: !!profileId,
  });

  const addAppointment = useMutation({
    mutationFn: async (newApp: { 
      title: string; 
      contact_id?: string;
      start_time: string;
      end_time: string;
      status?: string;
      color?: string;
      price?: number;
      notes?: string;
    }) => {
      if (!profileId) throw new Error('Profile not found');
      
      const { data, error } = await (supabase
        .from('appointments') as any)
        .insert([{
          profile_id: profileId,
          ...newApp,
          status: newApp.status || 'confirmed'
        }]);

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments', profileId] });
      toast.success('Compromisso agendado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao agendar: ' + error.message);
    },
  });

  const deleteAppointment = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase
        .from('appointments') as any)
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments', profileId] });
      toast.success('Agendamento removido!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao remover: ' + error.message);
    },
  });

  return {
    appointments,
    isLoading,
    addAppointment,
    deleteAppointment
  };
}
