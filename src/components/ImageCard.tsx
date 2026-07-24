import type { ImageFile } from '@/store/renameStore';
import { CardContainer, CardBody, CardItem } from '@/components/ui/3d-card';

interface Props {
  image: ImageFile;
}

export default function ImageCard({ image }: Props) {
  return (
    <CardContainer containerClassName="!p-0">
      <CardBody className="w-full !h-auto">
        <CardItem translateZ={30} className="w-full">
          <div className="group bg-white/40 backdrop-blur-md rounded-xl border border-gray-100 overflow-hidden
            shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      {/* 缩略图 */}
      <div className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">
        <img
          src={image.previewUrl}
          alt={image.originalName}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>

      {/* 文件名信息 */}
      <div className="p-2.5 space-y-1">
        <p className="text-xs text-gray-400 truncate" title={image.originalName}>
          {image.originalName}
        </p>
        <p className="text-xs text-orange-500 font-medium truncate" title={image.newName}>
          → {image.newName}
        </p>
      </div>
    </div>
        </CardItem>
      </CardBody>
    </CardContainer>
  );
}