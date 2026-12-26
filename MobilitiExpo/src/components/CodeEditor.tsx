import React, { forwardRef, useState, useCallback, useMemo } from 'react';
import {
  View,
  TextInput,
  ScrollView,
  Text,
  StyleSheet,
  NativeSyntheticEvent,
  TextInputSelectionChangeEventData,
  Platform,
} from 'react-native';
import SyntaxHighlighter from '../utils/syntaxHighlighter';

interface CodeEditorProps {
  code: string;
  language: string;
  onChange: (code: string) => void;
  readOnly?: boolean;
}

const CodeEditor = forwardRef<TextInput, CodeEditorProps>(
  ({ code, language, onChange, readOnly = false }, ref) => {
    const [selection, setSelection] = useState({ start: 0, end: 0 });
    const [lineNumbers, setLineNumbers] = useState<string[]>([]);

    React.useEffect(() => {
      const lines = code.split('\n');
      const numbers = lines.map((_, index) => (index + 1).toString());
      setLineNumbers(numbers);
    }, [code]);

    const handleSelectionChange = useCallback(
      (event: NativeSyntheticEvent<TextInputSelectionChangeEventData>) => {
        setSelection(event.nativeEvent.selection);
      },
      []
    );

    const handleTextChange = useCallback(
      (text: string) => {
        onChange(text);
      },
      [onChange]
    );

    // Kept between renders: moving the cursor also renders this component
    const highlightedCode = useMemo(
      () => SyntaxHighlighter.highlight(code, language),
      [code, language]
    );

    return (
      <ScrollView
        style={styles.container}
        horizontal={true}
        showsHorizontalScrollIndicator={true}
      >
        <View style={styles.editorWrapper}>
          <View style={styles.lineNumbers}>
            {lineNumbers.map((num, index) => (
              <Text key={index} style={styles.lineNumber}>
                {num}
              </Text>
            ))}
          </View>

          <View style={styles.codeContainer}>
            <View style={styles.highlightLayer} pointerEvents="none">
              {highlightedCode}
            </View>

            <TextInput
              ref={ref}
              style={styles.codeInput}
              value={code}
              onChangeText={handleTextChange}
              onSelectionChange={handleSelectionChange}
              selection={selection}
              multiline={true}
              editable={!readOnly}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="off"
              spellCheck={false}
              textAlignVertical="top"
              scrollEnabled={false}
              placeholderTextColor="#666"
              placeholder="Start coding..."
            />
          </View>
        </View>
      </ScrollView>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d0d0d',
  },
  editorWrapper: {
    flexDirection: 'row',
    minWidth: '100%',
  },
  lineNumbers: {
    backgroundColor: '#1a1a1a',
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRightWidth: 1,
    borderRightColor: '#333',
  },
  lineNumber: {
    color: '#666',
    fontSize: 14,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    lineHeight: 20,
    textAlign: 'right',
    minWidth: 30,
  },
  codeContainer: {
    flex: 1,
    position: 'relative',
  },
  highlightLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
  },
  codeInput: {
    flex: 1,
    padding: 16,
    fontSize: 14,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    color: 'transparent',
    lineHeight: 20,
    textAlignVertical: 'top',
  },
});

CodeEditor.displayName = 'CodeEditor';

export default CodeEditor;
