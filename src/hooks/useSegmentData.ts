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

export function useSegmentData<T = any>(segment: string, type: string, profileId?: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const effectiveId = profileId !== undefined ? profileId : user?.id;
  
  // NOME DA TABELA SEM ESPAÇOS - segment_records
  const TABLE_NAME = 'segment_records';
  
  const queryKey = [TABLE_NAME, segment, type, effectiveId];

  const { data: records = [], isLoading, error } = useQuery({
    queryKey,
    queryFn: async () => {
      if (!effectiveId) return [];
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .select('*')
        .eq('profile_id', effectiveId)
        .eq('segment', segment)
        .eq('type', type)
        .order('created_at', { ascending: false });

      if (error) {
        console.error(`[useSegmentData] Erro ao buscar:`, error);
        throw error;
      }
      return data as SegmentRecord<T>[];
    },
    enabled: !!effectiveId,
  });

  const addRecord = useMutation({
    mutationFn: async (newData: T) => {
      if (!effectiveId) throw new Error('Usuário não autenticado');
      const { data, error } = await (supabase.from(TABLE_NAME as any) as any)
        .insert({
          profile_id: effectiveId,
          segment,
          type,
          data: newData,
        })
        .select()
        .single();

      if (error) {
        console.error(`[useSegmentData] Erro ao ADICIONAR:`, error);
        throw error;
      }
      return data as SegmentRecord<T>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const updateRecord = useMutation({
    mutationFn: async ({ id, newData }: { id: string; newData: T }) => {
      if (!effectiveId) throw new Error('Usuário não autenticado');
      const { data, error } = await (supabase.from(TABLE_NAME as any) as any)
        .update({
          data: newData,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .eq('profile_id', effectiveId)
        .select()
        .single();

      if (error) {
        console.error(`[useSegmentData] Erro ao ATUALIZAR:`, error);
        throw error;
      }
      return data as SegmentRecord<T>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const deleteRecord = useMutation({
    mutationFn: async (id: string) => {
      if (!effectiveId) throw new Error('Usuário não autenticado');
      const { error } = await supabase
        .from(TABLE_NAME)
        .delete()
        .eq('id', id)
        .eq('profile_id', effectiveId);

      if (error) {
        console.error(`[useSegmentData] Erro ao DELETAR:`, error);
        throw error;
      }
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
