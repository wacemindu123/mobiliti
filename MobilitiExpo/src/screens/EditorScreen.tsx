import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Alert,
} from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import CodeEditor from '../components/CodeEditor';
import AIAssistantPanel from '../components/AIAssistantPanel';
import QuickInsertBar from '../components/QuickInsertBar';
import FileService from '../services/fileService';
import useEditorStore from '../stores/editorStore';

type EditorScreenRouteProp = RouteProp<RootStackParamList, 'Editor'>;

const EditorScreen: React.FC = () => {
  const route = useRoute<EditorScreenRouteProp>();
  const { filePath } = route.params;
  
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showAIPanel, setShowAIPanel] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  
  const { addOpenFile, updateFileContent } = useEditorStore();
  const editorRef = useRef<TextInput>(null);

  useEffect(() => {
    loadFile();
  }, [filePath]);

  const loadFile = async () => {
    try {
      setIsLoading(true);
      const content = await FileService.readFile(filePath);
      setCode(content);
      addOpenFile({ path: filePath, content });
    } catch (error) {
      Alert.alert('Error', 'Failed to load file');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    setIsDirty(true);
    updateFileContent(filePath, newCode);
  };

  const handleSave = async () => {
    try {
      await FileService.writeFile(filePath, code);
      setIsDirty(false);
      Alert.alert('Success', 'File saved');
    } catch (error) {
      Alert.alert('Error', 'Failed to save file');
    }
  };

  const handleAISuggestion = (suggestion: string) => {
    setCode(suggestion);
    setIsDirty(true);
    setShowAIPanel(false);
  };

  const insertText = (text: string) => {
    if (editorRef.current) {
      // Insert text at cursor position
      const selection = editorRef.current.props.selection;
      if (selection) {
        const newCode = 
          code.slice(0, selection.start) + 
          text + 
          code.slice(selection.end);
        setCode(newCode);
        setIsDirty(true);
      }
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={100}
    >
      <View style={styles.toolbar}>
        <TouchableOpacity 
          style={styles.toolbarButton}
          onPress={handleSave}
          disabled={!isDirty}
        >
          <Text style={[styles.toolbarButtonText, !isDirty && styles.disabledText]}>
            Save
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.toolbarButton}
          onPress={() => setShowAIPanel(!showAIPanel)}
        >
          <Text style={styles.toolbarButtonText}>
            AI {showAIPanel ? '✕' : '✨'}
          </Text>
        </TouchableOpacity>

        {isDirty && (
          <View style={styles.dirtyIndicator}>
            <Text style={styles.dirtyText}>Modified</Text>
          </View>
        )}
      </View>

      <View style={styles.editorContainer}>
        <CodeEditor
          ref={editorRef}
          code={code}
          language={getLanguageFromPath(filePath)}
          onChange={handleCodeChange}
        />
      </View>

      <QuickInsertBar onInsert={insertText} />

      {showAIPanel && (
        <AIAssistantPanel
          code={code}
          onSuggestion={handleAISuggestion}
          onClose={() => setShowAIPanel(false)}
        />
      )}
    </KeyboardAvoidingView>
  );
};

const getLanguageFromPath = (path: string): string => {
  const extension = path.split('.').pop()?.toLowerCase();
  const languageMap: { [key: string]: string } = {
    'js': 'javascript',
    'jsx': 'javascript',
    'ts': 'typescript',
    'tsx': 'typescript',
    'py': 'python',
    'java': 'java',
    'swift': 'swift',
    'kt': 'kotlin',
    'cpp': 'cpp',
    'c': 'c',
    'go': 'go',
    'rs': 'rust',
    'rb': 'ruby',
    'php': 'php',
    'html': 'html',
    'css': 'css',
    'json': 'json',
    'xml': 'xml',
    'md': 'markdown',
  };
  return languageMap[extension || ''] || 'plaintext';
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d0d0d',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0d0d0d',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
  },
  toolbar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  toolbarButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    backgroundColor: '#2a2a2a',
    borderRadius: 6,
  },
  toolbarButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  disabledText: {
    opacity: 0.5,
  },
  dirtyIndicator: {
    marginLeft: 'auto',
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#FF9800',
    borderRadius: 4,
  },
  dirtyText: {
    color: '#000',
    fontSize: 12,
    fontWeight: '600',
  },
  editorContainer: {
    flex: 1,
  },
});

export default EditorScreen;
