import { create } from 'zustand';

export interface ImageFile {
  id: string;
  handle: FileSystemFileHandle;
  originalName: string;
  extension: string;
  previewUrl: string;
  newName: string;
}

export interface RenameConfig {
  prefix: string;
  startNumber: number;
  padLength: number;
  separator: string;
  suffix: string;
  keepOriginal: boolean;
}

interface RenameStore {
  dirHandle: FileSystemDirectoryHandle | null;
  images: ImageFile[];
  config: RenameConfig;
  loading: boolean;
  renameResult: { success: number; failed: number } | null;
  setDirHandle: (handle: FileSystemDirectoryHandle) => void;
  setImages: (images: ImageFile[]) => void;
  setConfig: (config: Partial<RenameConfig>) => void;
  setLoading: (loading: boolean) => void;
  setRenameResult: (result: { success: number; failed: number } | null) => void;
  updateNewNames: () => void;
  reset: () => void;
}

function generateNewName(
  index: number,
  config: RenameConfig,
  originalName: string,
  extension: string
): string {
  const { prefix, startNumber, padLength, separator, suffix, keepOriginal } = config;
  const num = String(startNumber + index).padStart(padLength, '0');

  if (keepOriginal) {
    const baseName = originalName.substring(0, originalName.lastIndexOf('.'));
    return `${prefix}${num}${separator}${baseName}${suffix}.${extension}`;
  }
  return `${prefix}${num}${suffix}.${extension}`;
}

const defaultConfig: RenameConfig = {
  prefix: '',
  startNumber: 1,
  padLength: 3,
  separator: '',
  suffix: '',
  keepOriginal: false,
};

export const useRenameStore = create<RenameStore>((set, get) => ({
  dirHandle: null,
  images: [],
  config: { ...defaultConfig },
  loading: false,
  renameResult: null,

  setDirHandle: (handle) => set({ dirHandle: handle }),

  setImages: (images) => set({ images }),

  setConfig: (partial) => {
    set((state) => ({ config: { ...state.config, ...partial } }));
    get().updateNewNames();
  },

  setLoading: (loading) => set({ loading }),

  setRenameResult: (result) => set({ renameResult: result }),

  updateNewNames: () => {
    const { images, config } = get();
    const updated = images.map((img, i) => ({
      ...img,
      newName: generateNewName(i, config, img.originalName, img.extension),
    }));
    set({ images: updated });
  },

  reset: () =>
    set({
      dirHandle: null,
      images: [],
      config: { ...defaultConfig },
      loading: false,
      renameResult: null,
    }),
}));