import { useRenameStore } from '@/store/renameStore';
import ImageCard from './ImageCard';
import { ImageIcon } from 'lucide-react';

export default function ImageGrid() {
  const { images, loading } = useRenameStore();

  if (images.length === 0 && !loading) {
    return (
      <section className="px-4 sm:px-6 py-16">
        <div className="max-w-5xl mx-auto text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gray-50 flex items-center justify-center">
            <ImageIcon className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-400 text-sm">点击上方「选择文件夹」开始加载商品图片</p>
          <p className="text-gray-300 text-xs mt-1">
            支持 JPG / PNG / GIF / WebP / BMP / SVG / TIFF / ICO
          </p>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="px-4 sm:px-6 py-16">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="aspect-square rounded-xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="px-4 sm:px-6 py-4 flex-1 overflow-y-auto">
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {images.map((img) => (
            <ImageCard key={img.id} image={img} />
          ))}
        </div>
      </div>
    </section>
  );
}