import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { knowledgeApi } from '../api/knowledge';
import { KnowledgeItemCreate, KnowledgeItemUpdate } from '../types/knowledge';

export const useKnowledgeFolders = () => {
  return useQuery({
    queryKey: ['knowledge-folders'],
    queryFn: () => knowledgeApi.getFolders(),
  });
};

export const useKnowledgeItems = (folderId?: number) => {
  return useQuery({
    queryKey: ['knowledge', { folderId }],
    queryFn: () => knowledgeApi.getAll(0, 100, folderId),
  });
};

export const useKnowledgeItem = (id: number) => {
  return useQuery({
    queryKey: ['knowledge', id],
    queryFn: () => knowledgeApi.getById(id),
    enabled: !!id,
  });
};

export const useCreateKnowledge = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: KnowledgeItemCreate) => knowledgeApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge'] });
    },
  });
};

export const useUpdateKnowledge = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: KnowledgeItemUpdate }) => knowledgeApi.update(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['knowledge'] });
      queryClient.invalidateQueries({ queryKey: ['knowledge', variables.id] });
    },
  });
};

export const useDeleteKnowledge = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => knowledgeApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge'] });
    },
  });
};
