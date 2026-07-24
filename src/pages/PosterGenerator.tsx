import { useRef, useState } from 'react';
import {
  Upload, Sparkles, Download, Trash2, Loader2, X, ImageIcon,
} from 'lucide-react';
import {
  usePosterStore,
  CAMERA_ANGLES,
  LIGHTING_STYLES,
  BACKGROUNDS,
  IMAGE_SIZES,
  type GeneratedImage,
} from '@/store/posterStore';
import { generateImage, buildPrompt, downloadAll, fileToResizedBase64 } from '@/utils/imageApi';
import GridMotion from '@/components/ui/grid-motion';
import { CardContainer, CardBody, CardItem } from '@/components/ui/3d-card';

const GRID_ITEMS = [
  'https://images.unsplash.com/photo-1723403804231-f4e9b515fe9d?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1555952517-2e8e729e0b44?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1518173946687-a1e4e3a6a8e2?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1505144808419-1957a94ca61e?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1426604966848-d7adac402bff?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1433086966358-54859d0ed716?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1501854140801-50d01698950b?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1431794062232-2a99a5431c6c?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1497436072909-60f360e1d4b1?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1518837695005-2083093ee35b?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1540206395-68808572332f?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1470770903676-69b98201ea1c?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1446329813274-7c9036bd9a1f?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1504893524553-b855bce32c67?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1494500764479-0c8f2919a3d8?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?q=80&w=400&auto=format&fit=crop',
];

export default function PosterGenerator() {
  const {
    config, images, isGenerating, progress,
    setConfig, setReferenceImage, toggleAngle, toggleLighting, toggleBackground,
    setImages, updateImage, setIsGenerating, setProgress, getCombinations, reset,
  } = usePosterStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef(false);

  const combos = getCombinations();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setReferenceImage(file);
  };

  const handleGenerate = async () => {
    const hasText = config.productDescription.trim().length > 0;
    const hasImage = config.referenceImage !== null;
    if (!hasText && !hasImage) return;
    if (combos.length === 0) return;

    // 有图片无文字时，用默认描述引导图生图
    const description = hasText
      ? config.productDescription.trim()
      : 'Transform this product into professional e-commerce photography, keep the original product shape and composition, add studio lighting and clean background';

    // 将参考图转为缩略 base64（用于图生图）
    let referenceBase64: string | undefined;
    if (config.referenceImage) {
      try {
        referenceBase64 = await fileToResizedBase64(config.referenceImage, 512);
        console.log('[参考图] 已转为 base64, 长度:', referenceBase64.length);
      } catch (e) {
        console.warn('[参考图] 转换失败，将仅用文字生成:', e);
      }
    }

    abortRef.current = false;
    setIsGenerating(true);

    const newImages: GeneratedImage[] = combos.map((combo) => ({
      id: crypto.randomUUID(),
      url: '',
      prompt: buildPrompt(
        description,
        combo.angle.prompt,
        combo.lighting.prompt,
        combo.background.prompt
      ),
      comboLabel: `${combo.angle.label}-${combo.lighting.label}-${combo.background.label}`,
      loading: true,
    }));

    setImages(newImages);
    setProgress({ current: 0, total: newImages.length });

    // 控制并发
    const CONCURRENCY = 2;
    const DELAY_MS = 1000; // 每个请求完成后间隔 1 秒
    const queue = [...newImages];

    const processNext = async (): Promise<void> => {
      if (abortRef.current || queue.length === 0) return;
      const item = queue.shift()!;
      try {
        const url = await generateImage(item.prompt, config.imageSize, referenceBase64);
        updateImage(item.id, { url, loading: false });
      } catch (err: any) {
        console.error('[生成失败]', item.comboLabel, err);
        updateImage(item.id, { loading: false, error: err.message || '生成失败' });
      }
      setProgress((p) => ({ ...p, current: p.current + 1 }));
      await new Promise((r) => setTimeout(r, DELAY_MS));
      await processNext();
    };

    const workers = Array.from({ length: Math.min(CONCURRENCY, queue.length) }, () =>
      processNext()
    );
    await Promise.all(workers);

    setIsGenerating(false);
  };

  const handleStop = () => {
    abortRef.current = true;
    setIsGenerating(false);
    // 清除剩余「生成中」状态
    const { images: currentImages } = usePosterStore.getState();
    currentImages.forEach((img) => {
      if (img.loading) {
        updateImage(img.id, { loading: false, error: '已取消' });
      }
    });
  };

  const handleDownloadAll = async () => {
    const done = images.filter((i) => i.url && !i.loading);
    if (done.length === 0) return;
    await downloadAll(done.map((i) => ({ url: i.url, comboLabel: i.comboLabel })));
  };

  const handleDownloadSingle = (img: GeneratedImage) => {
    const link = document.createElement('a');
    link.href = img.url;
    link.download = `poster_${img.comboLabel}.png`;
    link.click();
  };

  const doneCount = images.filter((i) => i.url && !i.loading).length;
  const errorCount = images.filter((i) => i.error).length;

  return (
    <div className="flex-1 flex flex-col min-h-0 relative">
      {/* 网格动态背景 */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <GridMotion items={GRID_ITEMS} gradientColor="rgba(249, 115, 22, 0.15)" />
      </div>
      {/* 内容层 */}
      <div className="relative z-10 flex flex-col flex-1 min-h-0">
      {/* 配置区 */}
      <div className="px-4 sm:px-6 py-5 shrink-0">
        <div className="max-w-5xl mx-auto space-y-4">
          {/* 商品描述 + 参考图 */}
          <div className="bg-white/40 backdrop-blur-md rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-gray-700">商品描述</span>
              <span className="text-xs text-gray-400">上传图片或填写文字描述，二选一即可</span>
            </div>
            <div className="flex gap-4">
              {/* 文字描述 */}
              <textarea
                value={config.productDescription}
                onChange={(e) => setConfig({ productDescription: e.target.value })}
                placeholder="详细描述你的商品，例如：一只白色陶瓷咖啡杯，简约设计，哑光表面，带木柄把手，放在木桌上..."
                rows={4}
                className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-sm bg-white/40 backdrop-blur-sm
                  focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400
                  transition-all resize-none placeholder:text-gray-300"
              />

              {/* 上传参考图 */}
              <div className="shrink-0 flex flex-col items-center gap-2">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="w-[120px] h-[120px] rounded-xl border-2 border-dashed border-gray-200 bg-white/40 backdrop-blur-sm
                    hover:border-orange-300 hover:bg-orange-50/50 transition-all cursor-pointer
                    flex items-center justify-center overflow-hidden relative group"
                >
                  {config.referencePreview ? (
                    <>
                      <img
                        src={config.referencePreview}
                        alt="参考图"
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={(e) => { e.stopPropagation(); setReferenceImage(null); }}
                        className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/40
                          flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3 text-white" />
                      </button>
                    </>
                  ) : (
                    <div className="text-center text-gray-300">
                      <Upload className="w-5 h-5 mx-auto mb-0.5" />
                      <span className="text-[11px]">上传商品图</span>
                    </div>
                  )}
                </div>
                <span className="text-[11px] text-gray-400">参考图</span>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {/* 机位 / 光影 / 背景 选择 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <TagGroup
              title="机位"
              items={CAMERA_ANGLES}
              selected={config.selectedAngles}
              onToggle={toggleAngle}
            />
            <TagGroup
              title="光影"
              items={LIGHTING_STYLES}
              selected={config.selectedLightings}
              onToggle={toggleLighting}
            />
            <TagGroup
              title="背景"
              items={BACKGROUNDS}
              selected={config.selectedBackgrounds}
              onToggle={toggleBackground}
            />
          </div>

          {/* 图片尺寸 + 统计 */}
          <div className="flex items-center gap-4 flex-wrap">
            <select
              value={config.imageSize}
              onChange={(e) => setConfig({ imageSize: e.target.value })}
              className="px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white/40 backdrop-blur-md
                focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
            >
              {IMAGE_SIZES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <span className="text-sm text-gray-500">
              共 <strong className="text-orange-500">{combos.length}</strong> 张待生成
            </span>
          </div>

          {/* 操作按钮 */}
          <div className="flex items-center gap-3 flex-wrap">
            {!isGenerating ? (
              <button
                onClick={handleGenerate}
                disabled={(!config.productDescription.trim() && !config.referenceImage) || combos.length === 0}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl
                  bg-gradient-to-r from-orange-500 to-orange-600
                  hover:from-orange-600 hover:to-orange-700
                  active:scale-[0.97] text-white font-medium text-sm
                  shadow-sm shadow-orange-200 transition-all duration-150
                  disabled:opacity-40 disabled:pointer-events-none"
              >
                <Sparkles className="w-4 h-4" />
                开始生成
              </button>
            ) : (
              <button
                onClick={handleStop}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl
                  bg-red-500 hover:bg-red-600 active:scale-[0.97]
                  text-white font-medium text-sm transition-all duration-150"
              >
                <X className="w-4 h-4" />
                停止生成
              </button>
            )}

            {doneCount > 0 && !isGenerating && (
              <button
                onClick={handleDownloadAll}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl
                  border border-gray-200 hover:bg-gray-50 text-gray-600 font-medium text-sm
                  transition-all duration-150"
              >
                <Download className="w-4 h-4" />
                下载全部 ({doneCount} 张)
              </button>
            )}

            {images.length > 0 && !isGenerating && (
              <button
                onClick={reset}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl
                  text-gray-400 hover:text-red-500 font-medium text-sm transition-all"
              >
                <Trash2 className="w-4 h-4" />
                清空
              </button>
            )}
          </div>

          {/* 进度条 */}
          {isGenerating && progress.total > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm text-gray-500">
                <span className="flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  生成中...
                </span>
                <span>{progress.current} / {progress.total}</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-orange-400 to-orange-500 rounded-full transition-all duration-300"
                  style={{ width: `${(progress.current / progress.total) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 结果区 */}
      {images.length > 0 && (
        <div className="px-4 sm:px-6 py-4 flex-1 overflow-y-auto min-h-0">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-600">
                生成结果
                {isGenerating && (
                  <span className="ml-2 text-orange-500">({doneCount}/{images.length})</span>
                )}
                {!isGenerating && errorCount > 0 && (
                  <span className="ml-2 text-red-400">({errorCount} 张失败)</span>
                )}
              </h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {images.map((img) => (
                <ResultCard
                  key={img.id}
                  image={img}
                  onDownload={() => handleDownloadSingle(img)}
                />
              ))}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

/* 标签选择组 */
function TagGroup({
  title,
  items,
  selected,
  onToggle,
}: {
  title: string;
  items: { value: string; label: string }[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <CardContainer containerClassName="!p-0">
      <CardBody className="w-full !h-auto">
        <CardItem translateZ={40} className="w-full">
          <div className="bg-white/40 backdrop-blur-md rounded-xl border border-gray-100 p-3">
            <h4 className="text-xs font-medium text-gray-400 mb-2">{title}</h4>
            <div className="flex flex-wrap gap-1.5">
              {items.map((item) => {
                const active = selected.includes(item.value);
                return (
                  <button
                    key={item.value}
                    onClick={() => onToggle(item.value)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-150 backdrop-blur-sm
                      ${active
                        ? 'bg-orange-50/60 text-orange-600 border border-orange-200'
                        : 'bg-gray-50/50 text-gray-400 border border-gray-100 hover:border-gray-200 hover:text-gray-500'
                      }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </CardItem>
      </CardBody>
    </CardContainer>
  );
}

/* 结果卡片 */
function ResultCard({
  image,
  onDownload,
}: {
  image: GeneratedImage;
  onDownload: () => void;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <CardContainer containerClassName="!p-0">
      <CardBody className="w-full !h-auto">
        <CardItem translateZ={30} className="w-full">
          <div className="group bg-white/40 backdrop-blur-md rounded-xl border border-gray-100 overflow-hidden
            shadow-sm hover:shadow-md transition-all duration-200">
      <div className="w-full h-40 sm:h-48 bg-gray-50 relative">
        {image.loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 text-orange-400 animate-spin" />
            <span className="text-xs text-gray-300">生成中...</span>
          </div>
        ) : image.error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 p-2">
            <X className="w-5 h-5 text-red-300" />
            <span className="text-xs text-red-400">{image.error}</span>
          </div>
        ) : image.url && !imgError ? (
          <img
            src={image.url}
            alt={image.comboLabel}
            className="absolute inset-0 w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 p-2">
            <ImageIcon className="w-5 h-5 text-gray-300" />
            <span className="text-xs text-gray-400">图片加载失败</span>
          </div>
        )}
        {image.url && !image.loading && !image.error && !imgError && (
          <button
            onClick={onDownload}
            className="absolute bottom-2 right-2 w-7 h-7 rounded-lg bg-black/50
              flex items-center justify-center opacity-0 group-hover:opacity-100
              transition-opacity hover:bg-black/70 z-10"
          >
            <Download className="w-3.5 h-3.5 text-white" />
          </button>
        )}
      </div>
      <div className="p-2">
        <p className="text-xs text-gray-400 truncate" title={image.comboLabel}>
          {image.comboLabel}
        </p>
      </div>
    </div>
        </CardItem>
      </CardBody>
    </CardContainer>
  );
}