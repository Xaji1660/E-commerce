import { FolderOpen, Image, Loader2 } from 'lucide-react';
import { useRenameStore } from '@/store/renameStore';

const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg', 'tiff', 'ico'];

export default function FolderSelector() {
  const { dirHandle, images, loading, setDirHandle, setImages, setLoading, updateNewNames, reset } =
    useRenameStore();

  const handleSelectFolder = async () => {
    try {
      const handle = await window.showDirectoryPicker();
      reset();
      setDirHandle(handle);
      setLoading(true);

      const loaded: ReturnType<typeof useRenameStore.getState>['images'] = [];

      for await (const [name, fileHandle] of (handle as any).entries()) {
        if (fileHandle.kind === 'file') {
          const ext = name.split('.').pop()?.toLowerCase() || '';
          if (IMAGE_EXTENSIONS.includes(ext)) {
            const file = await fileHandle.getFile();
            const previewUrl = URL.createObjectURL(file);
            loaded.push({
              id: crypto.randomUUID(),
              handle: fileHandle as FileSystemFileHandle,
              originalName: name,
              extension: ext,
              previewUrl,
              newName: '',
            });
          }
        }
      }

      setImages(loaded);
      setLoading(false);
      setTimeout(() => useRenameStore.getState().updateNewNames(), 0);
    } catch {
      // 用户取消选择
    }
  };

  const handleSelectFiles = async () => {
    try {
      const handles = await window.showOpenFilePicker({
        multiple: true,
        types: [{
          description: '图片',
          accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg', '.tiff', '.ico'] },
        }],
      });

      reset();
      setLoading(true);

      const loaded: ReturnType<typeof useRenameStore.getState>['images'] = [];

      for (const handle of handles) {
        const name = handle.name;
        const ext = name.split('.').pop()?.toLowerCase() || '';
        if (IMAGE_EXTENSIONS.includes(ext)) {
          const file = await handle.getFile();
          const previewUrl = URL.createObjectURL(file);
          loaded.push({
            id: crypto.randomUUID(),
            handle,
            originalName: name,
            extension: ext,
            previewUrl,
            newName: '',
          });
        }
      }

      setImages(loaded);
      setLoading(false);
      setTimeout(() => useRenameStore.getState().updateNewNames(), 0);
    } catch {
      // 用户取消选择
    }
  };

  return (
    <section className="px-4 sm:px-6 py-5">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white/40 backdrop-blur-md rounded-xl border border-gray-100 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleSelectFolder}
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl
                bg-orange-500 hover:bg-orange-600 active:scale-[0.97]
                text-white font-medium text-sm shadow-sm shadow-orange-200
                transition-all duration-150 disabled:opacity-60 disabled:pointer-events-none"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FolderOpen className="w-4 h-4" />
              )}
              {loading ? '加载中...' : '选择文件夹'}
            </button>
            <button
              onClick={handleSelectFiles}
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl
                border border-gray-200 hover:border-orange-300 hover:bg-orange-50/50
                text-gray-600 font-medium text-sm
                transition-all duration-150 disabled:opacity-60 disabled:pointer-events-none"
            >
              <Image className="w-4 h-4" />
              选择图片
            </button>
          </div>

          {images.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              {dirHandle && (
                <span className="truncate max-w-[200px]">{(dirHandle as any).name}</span>
              )}
              <span className="shrink-0 inline-flex items-center px-2 py-0.5 rounded-full bg-orange-50 text-orange-600 text-xs font-medium">
                {images.length} 张图片
              </span>
            </div>
          )}
        </div>
        </div>
      </div>
    </section>
  );
}