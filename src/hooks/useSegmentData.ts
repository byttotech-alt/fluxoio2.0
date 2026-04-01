import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';

export type SegmentRecord<T = any> = {
  id: string;
  profile_id: string;
  segment: string;
  type: string;
  data: T;
  created_at: string;
  updated_at: string;
};

export function useSegmentData<T = any>(segment: string, type: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const queryKey = ['segment_records', segment, type, user?.id];

  const { data: records = [], isLoading, error } = useQuery({
    queryKey,
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('segment_records')
        .select('*')
        .eq('profile_id', user.id)
        .eq('segment', segment)
        .eq('type', type)
        .order('created_at', { ascending: false });

      if (error) {
        console.error(`Erro ao buscar dados do segmento ${segment}/${type}:`, error);
        throw error;
      }

      return data as SegmentRecord<T>[];
    },
    enabled: !!user?.id,
  });

  const addRecord = useMutation({
    mutationFn: async (newData: T) => {
      if (!user?.id) throw new Error('Usuário não autenticado');

      const { data, error } = await (supabase
        .from('segment_records' as any) as any)
        .insert({
          profile_id: user.id,
          segment,
          type,
          data: newData,
        })
        .select()
        .single();

      if (error) throw error;
      return data as SegmentRecord<T>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const updateRecord = useMutation({
    mutationFn: async ({ id, newData }: { id: string; newData: T }) => {
      if (!user?.id) throw new Error('Usuário não autenticado');

      const { data, error } = await (supabase
        .from('segment_records' as any) as any)
        .update({
          data: newData,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .eq('profile_id', user.id)
        .select()
        .single();

      if (error) throw error;
      return data as SegmentRecord<T>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const deleteRecord = useMutation({
    mutationFn: async (id: string) => {
      if (!user?.id) throw new Error('Usuário não autenticado');

      const { error } = await supabase
        .from('segment_records')
        .delete()
        .eq('id', id)
        .eq('profile_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  return {
    records,
    isLoading,
    error,
    addRecord: addRecord.mutateAsync,
    updateRecord: updateRecord.mutateAsync,
    deleteRecord: deleteRecord.mutateAsync,
    isAdding: addRecord.isPending,
    isUpdating: updateRecord.isPending,
    isDeleting: deleteRecord.isPending,
  };
}
