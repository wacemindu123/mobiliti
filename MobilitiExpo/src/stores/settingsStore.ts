import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Theme = 'light' | 'dark';

interface SettingsStore {
  // Appearance
  theme: Theme;
  fontSize: number;
  fontFamily: string;
  syntaxHighlighting: boolean;
  
  // Editor
  autoSave: boolean;
  autoSaveDelay: number;
  tabSize: number;
  showLineNumbers: boolean;
  wordWrap: boolean;
  
  // Security
  biometricEnabled: boolean;
  sessionTimeout: number;
  
  // Remote
  remoteHost: string | null;
  remotePort: number;
  
  // AI
  aiProvider: 'openai' | 'anthropic';
  aiModel: string;
  aiApiKey: string | null;
  
  // Actions
  setTheme: (theme: Theme) => void;
  setFontSize: (size: number) => void;
  setSyntaxHighlighting: (enabled: boolean) => void;
  setAutoSave: (enabled: boolean) => void;
  setBiometricEnabled: (enabled: boolean) => void;
  setRemoteConnection: (host: string, port: number) => void;
  setAIConfig: (provider: 'openai' | 'anthropic', model: string, apiKey: string) => void;
  resetSettings: () => void;
}

const defaultSettings = {
  theme: 'dark' as Theme,
  fontSize: 14,
  fontFamily: 'Menlo',
  syntaxHighlighting: true,
  autoSave: false,
  autoSaveDelay: 30000, // 30 seconds
  tabSize: 2,
  showLineNumbers: true,
  wordWrap: false,
  biometricEnabled: false,
  sessionTimeout: 300000, // 5 minutes
  remoteHost: null,
  remotePort: 22,
  aiProvider: 'openai' as const,
  aiModel: 'gpt-4',
  aiApiKey: null,
};

const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...defaultSettings,

      setTheme: (theme) => set({ theme }),
      
      setFontSize: (fontSize) => set({ fontSize }),
      
      setSyntaxHighlighting: (syntaxHighlighting) => set({ syntaxHighlighting }),
      
      setAutoSave: (autoSave) => set({ autoSave }),
      
      setBiometricEnabled: (biometricEnabled) => set({ biometricEnabled }),
      
      setRemoteConnection: (host, port) => set({ remoteHost: host, remotePort: port }),
      
      setAIConfig: (provider, model, apiKey) => set({
        aiProvider: provider,
        aiModel: model,
        aiApiKey: apiKey,
      }),
      
      resetSettings: () => set(defaultSettings),
    }),
    {
      name: 'settings-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        theme: state.theme,
        fontSize: state.fontSize,
        fontFamily: state.fontFamily,
        syntaxHighlighting: state.syntaxHighlighting,
        autoSave: state.autoSave,
        autoSaveDelay: state.autoSaveDelay,
        tabSize: state.tabSize,
        showLineNumbers: state.showLineNumbers,
        wordWrap: state.wordWrap,
        biometricEnabled: state.biometricEnabled,
        sessionTimeout: state.sessionTimeout,
        aiProvider: state.aiProvider,
        aiModel: state.aiModel,
        // Don't persist sensitive data
      }),
    }
  )
);

export default useSettingsStore;
