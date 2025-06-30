import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Project {
  id: string;
  name: string;
  path: string;
  lastOpenFile?: string;
  lastOpened: Date;
}

interface ProjectStore {
  currentProject: Project | null;
  recentProjects: Project[];
  setCurrentProject: (project: Project) => void;
  addRecentProject: (project: Project) => void;
  removeRecentProject: (projectId: string) => void;
  updateProjectLastFile: (projectId: string, filePath: string) => void;
  clearRecentProjects: () => void;
}

const useProjectStore = create<ProjectStore>()(
  persist(
    (set, get) => ({
      currentProject: null,
      recentProjects: [],

      setCurrentProject: (project) => {
        set({ currentProject: project });
        get().addRecentProject(project);
      },

      addRecentProject: (project) => {
        set((state) => {
          const filtered = state.recentProjects.filter(p => p.id !== project.id);
          const updated = [project, ...filtered].slice(0, 10); // Keep only 10 recent
          return { recentProjects: updated };
        });
      },

      removeRecentProject: (projectId) => {
        set((state) => ({
          recentProjects: state.recentProjects.filter(p => p.id !== projectId),
          currentProject: state.currentProject?.id === projectId ? null : state.currentProject,
        }));
      },

      updateProjectLastFile: (projectId, filePath) => {
        set((state) => {
          const updatedProjects = state.recentProjects.map(p =>
            p.id === projectId ? { ...p, lastOpenFile: filePath } : p
          );
          const updatedCurrent = state.currentProject?.id === projectId
            ? { ...state.currentProject, lastOpenFile: filePath }
            : state.currentProject;

          return {
            recentProjects: updatedProjects,
            currentProject: updatedCurrent,
          };
        });
      },

      clearRecentProjects: () => {
        set({ recentProjects: [], currentProject: null });
      },
    }),
    {
      name: 'project-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export default useProjectStore;
