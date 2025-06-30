import React from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';

interface QuickInsertBarProps {
  onInsert: (text: string) => void;
}

const QuickInsertBar: React.FC<QuickInsertBarProps> = ({ onInsert }) => {
  const symbols = [
    { label: '{ }', value: '{}' },
    { label: '[ ]', value: '[]' },
    { label: '( )', value: '()' },
    { label: '< >', value: '<>' },
    { label: '" "', value: '""' },
    { label: "' '", value: "''" },
    { label: '` `', value: '``' },
    { label: '=>', value: '=>' },
    { label: '...', value: '...' },
    { label: ';', value: ';' },
    { label: ':', value: ':' },
    { label: ',', value: ',' },
    { label: '=', value: '=' },
    { label: '+', value: '+' },
    { label: '-', value: '-' },
    { label: '*', value: '*' },
    { label: '/', value: '/' },
    { label: '%', value: '%' },
    { label: '!', value: '!' },
    { label: '?', value: '?' },
    { label: '&', value: '&' },
    { label: '|', value: '|' },
    { label: '@', value: '@' },
    { label: '#', value: '#' },
    { label: '$', value: '$' },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="always"
      >
        {symbols.map((symbol, index) => (
          <TouchableOpacity
            key={index}
            style={styles.button}
            onPress={() => onInsert(symbol.value)}
          >
            <Text style={styles.buttonText}>{symbol.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a1a',
    borderTopWidth: 1,
    borderTopColor: '#333',
    height: 44,
  },
  scrollContent: {
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  button: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 2,
    backgroundColor: '#2a2a2a',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontWeight: '600',
  },
});

export default QuickInsertBar;
