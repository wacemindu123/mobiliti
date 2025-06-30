import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import RemoteService from '../services/remoteService';
import useProjectStore from '../stores/projectStore';

interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'error';
  content: string;
  timestamp: Date;
}

const TerminalScreen: React.FC = () => {
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [currentCommand, setCurrentCommand] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  const scrollViewRef = useRef<ScrollView>(null);
  const inputRef = useRef<TextInput>(null);
  const { currentProject } = useProjectStore();

  useEffect(() => {
    connectToRemote();
    return () => {
      RemoteService.disconnect();
    };
  }, []);

  const connectToRemote = async () => {
    setIsConnecting(true);
    try {
      await RemoteService.connect();
      setIsConnected(true);
      addLine('output', 'Connected to remote terminal');
      
      // Set up output listener
      RemoteService.onOutput((data) => {
        addLine('output', data);
      });
      
      RemoteService.onError((error) => {
        addLine('error', error);
      });
    } catch (error) {
      addLine('error', 'Failed to connect to remote terminal');
      setIsConnected(false);
    } finally {
      setIsConnecting(false);
    }
  };

  const addLine = (type: 'input' | 'output' | 'error', content: string) => {
    const newLine: TerminalLine = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: new Date(),
    };
    
    setLines((prev) => [...prev, newLine]);
    
    // Auto-scroll to bottom
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const executeCommand = async () => {
    if (!currentCommand.trim() || !isConnected) return;
    
    // Add command to history
    setCommandHistory((prev) => [...prev, currentCommand]);
    setHistoryIndex(-1);
    
    // Display the command
    addLine('input', `$ ${currentCommand}`);
    
    try {
      await RemoteService.executeCommand(currentCommand);
    } catch (error) {
      addLine('error', 'Failed to execute command');
    }
    
    setCurrentCommand('');
  };

  const handleHistoryNavigation = (direction: 'up' | 'down') => {
    if (commandHistory.length === 0) return;
    
    let newIndex = historyIndex;
    
    if (direction === 'up') {
      newIndex = historyIndex === -1 
        ? commandHistory.length - 1 
        : Math.max(0, historyIndex - 1);
    } else {
      newIndex = historyIndex === commandHistory.length - 1
        ? -1
        : Math.min(commandHistory.length - 1, historyIndex + 1);
    }
    
    setHistoryIndex(newIndex);
    setCurrentCommand(newIndex === -1 ? '' : commandHistory[newIndex]);
  };

  const clearTerminal = () => {
    setLines([]);
    addLine('output', 'Terminal cleared');
  };

  const getLineStyle = (type: string) => {
    switch (type) {
      case 'input':
        return styles.inputLine;
      case 'error':
        return styles.errorLine;
      default:
        return styles.outputLine;
    }
  };

  if (isConnecting) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.connectingText}>Connecting to remote terminal...</Text>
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
        <View style={styles.statusContainer}>
          <View style={[styles.statusDot, { backgroundColor: isConnected ? '#4CAF50' : '#F44336' }]} />
          <Text style={styles.statusText}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </Text>
        </View>
        <TouchableOpacity onPress={clearTerminal} style={styles.clearButton}>
          <Text style={styles.clearButtonText}>Clear</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.outputContainer}
        contentContainerStyle={styles.outputContent}
      >
        {lines.map((line) => (
          <Text key={line.id} style={[styles.terminalText, getLineStyle(line.type)]}>
            {line.content}
          </Text>
        ))}
      </ScrollView>

      <View style={styles.inputContainer}>
        <Text style={styles.prompt}>$</Text>
        <TextInput
          ref={inputRef}
          style={styles.commandInput}
          value={currentCommand}
          onChangeText={setCurrentCommand}
          onSubmitEditing={executeCommand}
          placeholder="Enter command..."
          placeholderTextColor="#666"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          editable={isConnected}
        />
        <View style={styles.historyButtons}>
          <TouchableOpacity
            onPress={() => handleHistoryNavigation('up')}
            style={styles.historyButton}
          >
            <Text style={styles.historyButtonText}>↑</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleHistoryNavigation('down')}
            style={styles.historyButton}
          >
            <Text style={styles.historyButtonText}>↓</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d0d0d',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0d0d0d',
  },
  connectingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 16,
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    color: '#888',
    fontSize: 14,
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#2a2a2a',
    borderRadius: 4,
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 14,
  },
  outputContainer: {
    flex: 1,
    padding: 16,
  },
  outputContent: {
    paddingBottom: 20,
  },
  terminalText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
  },
  inputLine: {
    color: '#2196F3',
  },
  outputLine: {
    color: '#fff',
  },
  errorLine: {
    color: '#F44336',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#1a1a1a',
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  prompt: {
    color: '#4CAF50',
    fontSize: 16,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginRight: 8,
  },
  commandInput: {
    flex: 1,
    color: '#fff',
    fontSize: 14,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    paddingVertical: 8,
  },
  historyButtons: {
    flexDirection: 'row',
    marginLeft: 8,
  },
  historyButton: {
    padding: 8,
    marginHorizontal: 2,
    backgroundColor: '#2a2a2a',
    borderRadius: 4,
  },
  historyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default TerminalScreen;
