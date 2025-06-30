import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

interface GitFile {
  path: string;
  status: 'modified' | 'added' | 'deleted' | 'renamed';
  staged: boolean;
}

interface Branch {
  name: string;
  current: boolean;
}

interface Commit {
  sha: string;
  message: string;
  author: string;
  date: Date;
}

class GitService {
  private accessToken: string | null = null;
  private baseUrl = 'https://api.github.com';

  async authenticate(): Promise<void> {
    // In a real app, this would use OAuth flow
    // For now, we'll use a stored token
    try {
      const token = await SecureStore.getItemAsync('github_token');
      if (token) {
        this.accessToken = token;
      } else {
        throw new Error('No GitHub credentials found');
      }
    } catch (error) {
      throw new Error('Failed to authenticate with GitHub');
    }
  }

  async checkConnection(): Promise<boolean> {
    try {
      if (!this.accessToken) {
        await this.authenticate();
      }
      
      const response = await axios.get(`${this.baseUrl}/user`, {
        headers: { Authorization: `token ${this.accessToken}` },
      });
      
      return response.status === 200;
    } catch {
      return false;
    }
  }

  async getStatus(): Promise<GitFile[]> {
    // Mock implementation - in real app, this would call remote agent
    return [
      { path: 'src/App.tsx', status: 'modified', staged: false },
      { path: 'src/components/NewComponent.tsx', status: 'added', staged: true },
      { path: 'README.md', status: 'modified', staged: false },
    ];
  }

  async getBranches(): Promise<Branch[]> {
    // Mock implementation
    return [
      { name: 'main', current: true },
      { name: 'feature/new-ui', current: false },
      { name: 'develop', current: false },
    ];
  }

  async stageFile(filePath: string): Promise<void> {
    // Mock implementation - would call remote agent
    console.log(`Staging file: ${filePath}`);
  }

  async unstageFile(filePath: string): Promise<void> {
    // Mock implementation - would call remote agent
    console.log(`Unstaging file: ${filePath}`);
  }

  async commit(message: string): Promise<void> {
    if (!message.trim()) {
      throw new Error('Commit message is required');
    }
    
    // Mock implementation - would call remote agent
    console.log(`Committing with message: ${message}`);
  }

  async push(): Promise<void> {
    // Mock implementation - would call remote agent
    console.log('Pushing changes to remote');
  }

  async pull(): Promise<void> {
    // Mock implementation - would call remote agent
    console.log('Pulling changes from remote');
  }

  async getCommitHistory(limit: number = 20): Promise<Commit[]> {
    // Mock implementation
    return [
      {
        sha: 'abc123',
        message: 'Add new feature',
        author: 'John Doe',
        date: new Date(),
      },
      {
        sha: 'def456',
        message: 'Fix bug in editor',
        author: 'Jane Smith',
        date: new Date(Date.now() - 86400000),
      },
    ];
  }

  async createBranch(branchName: string): Promise<void> {
    if (!branchName.trim()) {
      throw new Error('Branch name is required');
    }
    
    console.log(`Creating branch: ${branchName}`);
  }

  async switchBranch(branchName: string): Promise<void> {
    console.log(`Switching to branch: ${branchName}`);
  }

  async disconnect(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync('github_token');
      this.accessToken = null;
    } catch (error) {
      throw new Error('Failed to disconnect GitHub');
    }
  }

  async storeCredentials(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync('github_token', token);
      this.accessToken = token;
    } catch (error) {
      throw new Error('Failed to store GitHub credentials');
    }
  }
}

export default new GitService();
