import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectsApi } from '../api/projects';
import { ProjectCreate, ProjectUpdate } from '../types/project';

export const useProjects = (status?: string) => {
  return useQuery({
    queryKey: ['projects', { status }],
    queryFn: () => projectsApi.getAll(0, 100, status),
  });
};

export const useProjectTree = () => {
  return useQuery({
    queryKey: ['projects', 'tree'],
    queryFn: () => projectsApi.getTree(),
  });
};

export const useProject = (id: number) => {
  return useQuery({
    queryKey: ['projects', id],
    queryFn: () => projectsApi.getById(id),
    enabled: !!id,
  });
};

export const useCreateProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ProjectCreate) => projectsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
};

export const useUpdateProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ProjectUpdate }) => projectsApi.update(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['projects', variables.id] });
    },
  });
};

export const useDeleteProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => projectsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
};

export const useLinkProjectGoal = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, goalId }: { projectId: number; goalId: number }) => 
      projectsApi.linkGoal(projectId, goalId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId] });
    },
  });
};

export const useUnlinkProjectGoal = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, goalId }: { projectId: number; goalId: number }) => 
      projectsApi.unlinkGoal(projectId, goalId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId] });
    },
  });
};
