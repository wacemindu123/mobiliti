import { create } from 'zustand';

interface OpenFile {
  path: string;
  content: string;
  isDirty: boolean;
  cursorPosition?: { line: number; column: number };
}

interface EditorStore {
  openFiles: OpenFile[];
  activeFilePath: string | null;
  
  addOpenFile: (file: Omit<OpenFile, 'isDirty'>) => void;
  closeFile: (path: string) => void;
  setActiveFile: (path: string) => void;
  updateFileContent: (path: string, content: string) => void;
  markFileSaved: (path: string) => void;
  setCursorPosition: (path: string, position: { line: number; column: number }) => void;
  getActiveFile: () => OpenFile | undefined;
  clearAllFiles: () => void;
}

const useEditorStore = create<EditorStore>((set, get) => ({
  openFiles: [],
  activeFilePath: null,

  addOpenFile: (file) => {
    set((state) => {
      const exists = state.openFiles.find(f => f.path === file.path);
      if (exists) {
        return { activeFilePath: file.path };
      }
      return {
        openFiles: [...state.openFiles, { ...file, isDirty: false }],
        activeFilePath: file.path,
      };
    });
  },

  closeFile: (path) => {
    set((state) => {
      const newFiles = state.openFiles.filter(f => f.path !== path);
      let newActive = state.activeFilePath;
      
      if (state.activeFilePath === path) {
        newActive = newFiles.length > 0 ? newFiles[newFiles.length - 1].path : null;
      }
      
      return {
        openFiles: newFiles,
        activeFilePath: newActive,
      };
    });
  },

  setActiveFile: (path) => {
    set({ activeFilePath: path });
  },

  updateFileContent: (path, content) => {
    set((state) => ({
      openFiles: state.openFiles.map(f =>
        f.path === path ? { ...f, content, isDirty: true } : f
      ),
    }));
  },

  markFileSaved: (path) => {
    set((state) => ({
      openFiles: state.openFiles.map(f =>
        f.path === path ? { ...f, isDirty: false } : f
      ),
    }));
  },

  setCursorPosition: (path, position) => {
    set((state) => ({
      openFiles: state.openFiles.map(f =>
        f.path === path ? { ...f, cursorPosition: position } : f
      ),
    }));
  },

  getActiveFile: () => {
    const state = get();
    return state.openFiles.find(f => f.path === state.activeFilePath);
  },

  clearAllFiles: () => {
    set({ openFiles: [], activeFilePath: null });
  },
}));

export default useEditorStore;
