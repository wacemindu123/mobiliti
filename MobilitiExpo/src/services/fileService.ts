import * as FileSystem from 'expo-file-system';

interface FileInfo {
  name: string;
  path: string;
  size: number;
  isDirectory: boolean;
  modificationTime: Date;
}

class FileService {
  private documentsPath = FileSystem.documentDirectory || '';

  async readFile(filePath: string): Promise<string> {
    try {
      return await FileSystem.readAsStringAsync(filePath);
    } catch (error) {
      throw new Error(`Failed to read file: ${error}`);
    }
  }

  async writeFile(filePath: string, content: string): Promise<void> {
    try {
      // Ensure directory exists
      const dirPath = filePath.substring(0, filePath.lastIndexOf('/'));
      if (!(await this.exists(dirPath))) {
        await this.createDirectory(dirPath);
      }
      await FileSystem.writeAsStringAsync(filePath, content);
    } catch (error) {
      throw new Error(`Failed to write file: ${error}`);
    }
  }

  async deleteFile(filePath: string): Promise<void> {
    try {
      await FileSystem.deleteAsync(filePath);
    } catch (error) {
      throw new Error(`Failed to delete file: ${error}`);
    }
  }

  async createDirectory(dirPath: string): Promise<void> {
    try {
      await FileSystem.makeDirectoryAsync(dirPath, { intermediates: true });
    } catch (error) {
      throw new Error(`Failed to create directory: ${error}`);
    }
  }

  async listDirectory(dirPath: string): Promise<FileInfo[]> {
    try {
      const items = await FileSystem.readDirectoryAsync(dirPath);
      const fileInfos: FileInfo[] = [];
      
      for (const item of items) {
        const itemPath = `${dirPath}/${item}`;
        const info = await FileSystem.getInfoAsync(itemPath);
        fileInfos.push({
          name: item,
          path: itemPath,
          size: info.exists ? info.size : 0,
          isDirectory: info.isDirectory || false,
          modificationTime: info.exists && info.modificationTime ? new Date(info.modificationTime * 1000) : new Date(),
        });
      }
      
      return fileInfos;
    } catch (error) {
      throw new Error(`Failed to list directory: ${error}`);
    }
  }

  async exists(path: string): Promise<boolean> {
    try {
      const info = await FileSystem.getInfoAsync(path);
      return info.exists;
    } catch (error) {
      return false;
    }
  }

  async getFileInfo(filePath: string): Promise<FileInfo | null> {
    try {
      const info = await FileSystem.getInfoAsync(filePath);
      if (!info.exists) return null;
      
      return {
        name: filePath.split('/').pop() || '',
        path: filePath,
        size: info.size || 0,
        isDirectory: info.isDirectory || false,
        modificationTime: info.modificationTime ? new Date(info.modificationTime * 1000) : new Date(),
      };
    } catch (error) {
      return null;
    }
  }

  async copyFile(sourcePath: string, destPath: string): Promise<void> {
    try {
      // Ensure destination directory exists
      const destDir = destPath.substring(0, destPath.lastIndexOf('/'));
      if (!(await this.exists(destDir))) {
        await this.createDirectory(destDir);
      }
      await FileSystem.copyAsync({ from: sourcePath, to: destPath });
    } catch (error) {
      throw new Error(`Failed to copy file: ${error}`);
    }
  }

  async moveFile(sourcePath: string, destPath: string): Promise<void> {
    try {
      await FileSystem.moveAsync({ from: sourcePath, to: destPath });
    } catch (error) {
      throw new Error(`Failed to move file: ${error}`);
    }
  }

  getDocumentsPath(): string {
    return this.documentsPath;
  }

  getFileExtension(fileName: string): string {
    const lastDot = fileName.lastIndexOf('.');
    return lastDot > 0 ? fileName.substring(lastDot + 1).toLowerCase() : '';
  }

  async searchFiles(dirPath: string, query: string): Promise<FileInfo[]> {
    try {
      const allFiles = await this.listDirectory(dirPath);
      return allFiles.filter(file => 
        file.name.toLowerCase().includes(query.toLowerCase())
      );
    } catch (error) {
      throw new Error(`Failed to search files: ${error}`);
    }
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}

export default new FileService();
