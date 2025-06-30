import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  RefreshControl,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import GitService from '../services/gitService';
import useProjectStore from '../stores/projectStore';

interface GitFile {
  path: string;
  status: 'modified' | 'added' | 'deleted' | 'renamed';
  staged: boolean;
}

interface Branch {
  name: string;
  current: boolean;
}

const GitScreen: React.FC = () => {
  const [files, setFiles] = useState<GitFile[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [currentBranch, setCurrentBranch] = useState('');
  const [commitMessage, setCommitMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { currentProject } = useProjectStore();

  useEffect(() => {
    loadGitStatus();
  }, []);

  const loadGitStatus = async () => {
    try {
      setIsLoading(true);
      const [status, branchList] = await Promise.all([
        GitService.getStatus(),
        GitService.getBranches(),
      ]);
      
      setFiles(status);
      setBranches(branchList);
      
      const current = branchList.find(b => b.current);
      setCurrentBranch(current?.name || 'main');
    } catch (error) {
      Alert.alert('Error', 'Failed to load git status');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadGitStatus();
  };

  const toggleStaging = async (file: GitFile) => {
    try {
      if (file.staged) {
        await GitService.unstageFile(file.path);
      } else {
        await GitService.stageFile(file.path);
      }
      loadGitStatus();
    } catch (error) {
      Alert.alert('Error', 'Failed to stage/unstage file');
    }
  };

  const handleCommit = async () => {
    if (!commitMessage.trim()) {
      Alert.alert('Error', 'Please enter a commit message');
      return;
    }

    const stagedFiles = files.filter(f => f.staged);
    if (stagedFiles.length === 0) {
      Alert.alert('Error', 'No files staged for commit');
      return;
    }

    try {
      setIsLoading(true);
      await GitService.commit(commitMessage);
      setCommitMessage('');
      Alert.alert('Success', 'Changes committed successfully');
      loadGitStatus();
    } catch (error) {
      Alert.alert('Error', 'Failed to commit changes');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePush = async () => {
    try {
      setIsLoading(true);
      await GitService.push();
      Alert.alert('Success', 'Changes pushed successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to push changes');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePull = async () => {
    try {
      setIsLoading(true);
      await GitService.pull();
      Alert.alert('Success', 'Changes pulled successfully');
      loadGitStatus();
    } catch (error) {
      Alert.alert('Error', 'Failed to pull changes');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'added':
        return '#4CAF50';
      case 'modified':
        return '#2196F3';
      case 'deleted':
        return '#F44336';
      case 'renamed':
        return '#FF9800';
      default:
        return '#888';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'added':
        return '+';
      case 'modified':
        return 'M';
      case 'deleted':
        return 'D';
      case 'renamed':
        return 'R';
      default:
        return '?';
    }
  };

  if (isLoading && files.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          tintColor="#fff"
        />
      }
    >
      <View style={styles.branchSection}>
        <Text style={styles.sectionTitle}>Current Branch</Text>
        <View style={styles.branchContainer}>
          <Text style={styles.branchName}>{currentBranch}</Text>
          <View style={styles.branchActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handlePull}
              disabled={isLoading}
            >
              <Text style={styles.actionButtonText}>Pull</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handlePush}
              disabled={isLoading}
            >
              <Text style={styles.actionButtonText}>Push</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.filesSection}>
        <Text style={styles.sectionTitle}>Changes</Text>
        {files.length === 0 ? (
          <Text style={styles.emptyText}>No changes detected</Text>
        ) : (
          files.map((file, index) => (
            <TouchableOpacity
              key={index}
              style={styles.fileItem}
              onPress={() => toggleStaging(file)}
            >
              <View style={styles.fileCheckbox}>
                {file.staged && (
                  <View style={styles.checkmark} />
                )}
              </View>
              <View style={styles.fileInfo}>
                <Text style={styles.fileName}>{file.path}</Text>
                <View style={styles.fileStatus}>
                  <Text style={[styles.statusIcon, { color: getStatusColor(file.status) }]}>
                    {getStatusIcon(file.status)}
                  </Text>
                  <Text style={[styles.statusText, { color: getStatusColor(file.status) }]}>
                    {file.status}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>

      <View style={styles.commitSection}>
        <Text style={styles.sectionTitle}>Commit Message</Text>
        <TextInput
          style={styles.commitInput}
          placeholder="Enter commit message..."
          placeholderTextColor="#666"
          value={commitMessage}
          onChangeText={setCommitMessage}
          multiline
          numberOfLines={4}
        />
        <TouchableOpacity
          style={[styles.commitButton, isLoading && styles.disabledButton]}
          onPress={handleCommit}
          disabled={isLoading || !commitMessage.trim()}
        >
          <Text style={styles.commitButtonText}>Commit Changes</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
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
  branchSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  branchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  branchName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  branchActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    backgroundColor: '#2a2a2a',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    marginLeft: 8,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  filesSection: {
    padding: 16,
  },
  emptyText: {
    color: '#666',
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 20,
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  fileCheckbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#666',
    borderRadius: 4,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    width: 12,
    height: 12,
    backgroundColor: '#4CAF50',
    borderRadius: 2,
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 4,
  },
  fileStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 6,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  statusText: {
    fontSize: 12,
    textTransform: 'capitalize',
  },
  commitSection: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  commitInput: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  commitButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  commitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
});

export default GitScreen;
