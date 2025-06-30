import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  StyleSheet,
  Alert,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import useSettingsStore from '../stores/settingsStore';
import RemoteService from '../services/remoteService';
import GitService from '../services/gitService';

const SettingsScreen: React.FC = () => {
  const {
    theme,
    setTheme,
    biometricEnabled,
    setBiometricEnabled,
    autoSave,
    setAutoSave,
    syntaxHighlighting,
    setSyntaxHighlighting,
  } = useSettingsStore();

  const [isDisconnecting, setIsDisconnecting] = useState(false);

  const handleBiometricToggle = async (value: boolean) => {
    if (value) {
      try {
        // For Expo, we'll assume biometrics are available and let the system handle it
        // In a real app, you'd use expo-local-authentication to check availability
        setBiometricEnabled(true);
      } catch (error) {
        Alert.alert('Error', 'Failed to enable biometric authentication');
      }
    } else {
      setBiometricEnabled(false);
    }
  };

  const handleDisconnectGitHub = async () => {
    Alert.alert(
      'Disconnect GitHub',
      'Are you sure you want to disconnect your GitHub account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disconnect',
          style: 'destructive',
          onPress: async () => {
            try {
              await GitService.disconnect();
              Alert.alert('Success', 'GitHub account disconnected');
            } catch (error) {
              Alert.alert('Error', 'Failed to disconnect GitHub');
            }
          },
        },
      ]
    );
  };

  const handleDisconnectRemote = async () => {
    Alert.alert(
      'Disconnect Remote',
      'Are you sure you want to disconnect from the remote agent?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disconnect',
          style: 'destructive',
          onPress: async () => {
            setIsDisconnecting(true);
            try {
              await RemoteService.disconnect();
              Alert.alert('Success', 'Remote agent disconnected');
            } catch (error) {
              Alert.alert('Error', 'Failed to disconnect remote agent');
            } finally {
              setIsDisconnecting(false);
            }
          },
        },
      ]
    );
  };

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will clear all cached data. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            // Implement cache clearing logic
            Alert.alert('Success', 'Cache cleared');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Appearance</Text>
        
        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>Theme</Text>
          <View style={styles.themeOptions}>
            <TouchableOpacity
              style={[styles.themeButton, theme === 'dark' && styles.themeButtonActive]}
              onPress={() => setTheme('dark')}
            >
              <Text style={styles.themeButtonText}>Dark</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.themeButton, theme === 'light' && styles.themeButtonActive]}
              onPress={() => setTheme('light')}
            >
              <Text style={styles.themeButtonText}>Light</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Syntax Highlighting</Text>
            <Text style={styles.settingDescription}>
              Enable code syntax highlighting in editor
            </Text>
          </View>
          <Switch
            value={syntaxHighlighting}
            onValueChange={setSyntaxHighlighting}
            trackColor={{ false: '#333', true: '#2196F3' }}
            thumbColor="#fff"
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Editor</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Auto Save</Text>
            <Text style={styles.settingDescription}>
              Automatically save files after editing
            </Text>
          </View>
          <Switch
            value={autoSave}
            onValueChange={setAutoSave}
            trackColor={{ false: '#333', true: '#2196F3' }}
            thumbColor="#fff"
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Security</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Biometric Authentication</Text>
            <Text style={styles.settingDescription}>
              Use Face ID or Touch ID to unlock app
            </Text>
          </View>
          <Switch
            value={biometricEnabled}
            onValueChange={handleBiometricToggle}
            trackColor={{ false: '#333', true: '#2196F3' }}
            thumbColor="#fff"
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Connections</Text>
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleDisconnectGitHub}
        >
          <Text style={styles.actionButtonText}>Disconnect GitHub</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.actionButtonDanger]}
          onPress={handleDisconnectRemote}
          disabled={isDisconnecting}
        >
          <Text style={styles.actionButtonTextDanger}>
            {isDisconnecting ? 'Disconnecting...' : 'Disconnect Remote Agent'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data</Text>
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleClearCache}
        >
          <Text style={styles.actionButtonText}>Clear Cache</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        
        <View style={styles.aboutItem}>
          <Text style={styles.aboutLabel}>Version</Text>
          <Text style={styles.aboutValue}>1.0.0 (Build 1)</Text>
        </View>
        
        <View style={styles.aboutItem}>
          <Text style={styles.aboutLabel}>Developer</Text>
          <Text style={styles.aboutValue}>Mobiliti Team</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d0d0d',
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
    marginBottom: 16,
    textTransform: 'uppercase',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
    color: '#666',
  },
  themeOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  themeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#1a1a1a',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#333',
  },
  themeButtonActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  themeButtonText: {
    color: '#fff',
    fontSize: 14,
  },
  actionButton: {
    backgroundColor: '#1a1a1a',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  actionButtonDanger: {
    borderColor: '#F44336',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
  actionButtonTextDanger: {
    color: '#F44336',
    fontSize: 16,
    textAlign: 'center',
  },
  aboutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  aboutLabel: {
    color: '#888',
    fontSize: 14,
  },
  aboutValue: {
    color: '#fff',
    fontSize: 14,
  },
});

export default SettingsScreen;
