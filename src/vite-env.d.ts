/// <reference types="vite/client" />

interface Window {
  showDirectoryPicker(): Promise<FileSystemDirectoryHandle>;
  showOpenFilePicker(options?: {
    multiple?: boolean;
    types?: { description?: string; accept: Record<string, string[]> }[];
  }): Promise<FileSystemFileHandle[]>;
}

interface FileSystemFileHandle {
  move(destination: FileSystemDirectoryHandle, name: string): Promise<void>;
  move(name: string): Promise<void>;
}
