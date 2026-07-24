import { CheckCircle2, XCircle, Play } from 'lucide-react';
import { useRenameStore } from '@/store/renameStore';

export default function ActionBar() {
  const { images, dirHandle, renameResult, setRenameResult, setImages } = useRenameStore();

  if (images.length === 0) return null;

  const handleRename = async () => {
    let success = 0;
    let failed = 0;

    for (const img of images) {
      try {
        if (dirHandle) {
          await (img.handle as any).move(dirHandle, img.newName);
        } else {
          await (img.handle as any).move(img.newName);
        }
        success++;
      } catch {
        failed++;
      }
    }

    setRenameResult({ success, failed });

    // 刷新图片列表中的名字
    const updated = images.map((img) => ({
      ...img,
      originalName: img.newName,
    }));
    setImages(updated);
  };

  return (
    <section className="sticky bottom-0 bg-white/40 backdrop-blur-md border-t border-gray-100 px-4 sm:px-6 py-3">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          {renameResult && (
            <div className="flex items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1 text-green-600">
                <CheckCircle2 className="w-4 h-4" />
                成功 {renameResult.success}
              </span>
              {renameResult.failed > 0 && (
                <span className="inline-flex items-center gap-1 text-red-500">
                  <XCircle className="w-4 h-4" />
                  失败 {renameResult.failed}
                </span>
              )}
            </div>
          )}
        </div>

        <button
          onClick={handleRename}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl
            bg-orange-500 hover:bg-orange-600 active:scale-[0.97]
            text-white font-medium text-sm shadow-sm shadow-orange-200
            transition-all duration-150"
        >
          <Play className="w-4 h-4" />
          批量重命名 ({images.length} 张)
        </button>
      </div>
    </section>
  );
}