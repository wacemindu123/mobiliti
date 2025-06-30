import React from 'react';
import { Text, StyleSheet, Platform } from 'react-native';

interface Token {
  type: string;
  value: string;
}

class SyntaxHighlighter {
  private static keywords: { [key: string]: string[] } = {
    javascript: [
      'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while',
      'do', 'break', 'continue', 'switch', 'case', 'default', 'try', 'catch',
      'finally', 'throw', 'new', 'this', 'super', 'class', 'extends', 'import',
      'export', 'from', 'as', 'async', 'await', 'true', 'false', 'null',
      'undefined', 'typeof', 'instanceof'
    ],
    typescript: [
      'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while',
      'do', 'break', 'continue', 'switch', 'case', 'default', 'try', 'catch',
      'finally', 'throw', 'new', 'this', 'super', 'class', 'extends', 'import',
      'export', 'from', 'as', 'async', 'await', 'true', 'false', 'null',
      'undefined', 'typeof', 'instanceof', 'interface', 'type', 'enum', 'public',
      'private', 'protected', 'readonly', 'static', 'abstract'
    ],
    python: [
      'def', 'class', 'if', 'elif', 'else', 'for', 'while', 'break', 'continue',
      'return', 'yield', 'try', 'except', 'finally', 'raise', 'with', 'as',
      'import', 'from', 'global', 'nonlocal', 'lambda', 'True', 'False', 'None',
      'and', 'or', 'not', 'in', 'is', 'pass', 'del'
    ],
  };

  static tokenize(code: string, language: string): Token[] {
    const tokens: Token[] = [];
    const keywords = this.keywords[language] || [];
    
    // Simple tokenizer - in a real app, you'd use a proper parser
    const regex = /(\s+|\/\/.*|\/\*[\s\S]*?\*\/|"[^"]*"|'[^']*'|`[^`]*`|\d+\.?\d*|\w+|[^\w\s])/g;
    let match;

    while ((match = regex.exec(code)) !== null) {
      const value = match[0];
      let type = 'text';

      if (/^\s+$/.test(value)) {
        type = 'whitespace';
      } else if (/^\/\//.test(value) || /^\/\*/.test(value)) {
        type = 'comment';
      } else if (/^["'`]/.test(value)) {
        type = 'string';
      } else if (/^\d/.test(value)) {
        type = 'number';
      } else if (keywords.includes(value)) {
        type = 'keyword';
      } else if (/^[a-zA-Z_$]/.test(value)) {
        type = 'identifier';
      } else {
        type = 'operator';
      }

      tokens.push({ type, value });
    }

    return tokens;
  }

  static highlight(code: string, language: string): React.ReactElement {
    const tokens = this.tokenize(code, language);
    
    return (
      <>
        {tokens.map((token, index) => (
          <Text key={index} style={this.getTokenStyle(token.type)}>
            {token.value}
          </Text>
        ))}
      </>
    );
  }

  private static getTokenStyle(tokenType: string) {
    switch (tokenType) {
      case 'keyword':
        return styles.keyword;
      case 'string':
        return styles.string;
      case 'comment':
        return styles.comment;
      case 'number':
        return styles.number;
      case 'operator':
        return styles.operator;
      case 'identifier':
        return styles.identifier;
      default:
        return styles.text;
    }
  }

  static getLanguageFromExtension(extension: string): string {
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
    
    return languageMap[extension.toLowerCase()] || 'plaintext';
  }
}

const styles = StyleSheet.create({
  text: {
    color: '#fff',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 14,
  },
  keyword: {
    color: '#569CD6', // Blue
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 14,
    fontWeight: 'bold',
  },
  string: {
    color: '#CE9178', // Orange
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 14,
  },
  comment: {
    color: '#6A9955', // Green
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 14,
    fontStyle: 'italic',
  },
  number: {
    color: '#B5CEA8', // Light green
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 14,
  },
  operator: {
    color: '#D4D4D4', // Light gray
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 14,
  },
  identifier: {
    color: '#9CDCFE', // Light blue
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 14,
  },
});

export default SyntaxHighlighter;
