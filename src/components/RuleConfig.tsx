import { useRenameStore } from '@/store/renameStore';
import { CardContainer, CardBody, CardItem } from '@/components/ui/3d-card';

export default function RuleConfig() {
  const { config, setConfig, images } = useRenameStore();

  if (images.length === 0) return null;

  return (
    <section className="px-4 sm:px-6 py-4">
      <div className="max-w-5xl mx-auto">
        <CardContainer containerClassName="!p-0">
          <CardBody className="w-full !h-auto">
            <CardItem translateZ={50} className="w-full">
              <div className="bg-white/40 backdrop-blur-md rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">重命名规则</h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {/* 前缀 */}
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-gray-400">前缀</span>
              <input
                type="text"
                value={config.prefix}
                onChange={(e) => setConfig({ prefix: e.target.value })}
                placeholder="如: 夏季新款-"
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm
                  focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400
                  transition-all placeholder:text-gray-300"
              />
            </label>

            {/* 起始编号 */}
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-gray-400">起始编号</span>
              <input
                type="number"
                min={1}
                value={config.startNumber}
                onChange={(e) => setConfig({ startNumber: Math.max(1, parseInt(e.target.value) || 1) })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm
                  focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400
                  transition-all"
              />
            </label>

            {/* 补零位数 */}
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-gray-400">补零位数</span>
              <input
                type="number"
                min={1}
                max={6}
                value={config.padLength}
                onChange={(e) => setConfig({ padLength: Math.max(1, Math.min(6, parseInt(e.target.value) || 1)) })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm
                  focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400
                  transition-all"
              />
            </label>

            {/* 分隔符 */}
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-gray-400">分隔符</span>
              <input
                type="text"
                value={config.separator}
                onChange={(e) => setConfig({ separator: e.target.value })}
                placeholder="如: _"
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm
                  focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400
                  transition-all placeholder:text-gray-300"
              />
            </label>

            {/* 后缀 */}
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-gray-400">后缀</span>
              <input
                type="text"
                value={config.suffix}
                onChange={(e) => setConfig({ suffix: e.target.value })}
                placeholder="如: -主图"
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm
                  focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400
                  transition-all placeholder:text-gray-300"
              />
            </label>

            {/* 保留原名 */}
            <label className="flex items-center gap-2 cursor-pointer select-none self-end pb-0.5">
              <input
                type="checkbox"
                checked={config.keepOriginal}
                onChange={(e) => setConfig({ keepOriginal: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 text-orange-500
                  focus:ring-orange-500/20 accent-orange-500"
              />
              <span className="text-xs text-gray-500">保留原名</span>
            </label>
          </div>

          {/* 实时预览示例 */}
          <div className="mt-4 pt-3 border-t border-gray-50">
            <span className="text-xs text-gray-400">
              预览示例：
              <span className="text-orange-600 font-medium ml-1">
                {images[0]?.newName || '—'}
              </span>
            </span>
          </div>
        </div>
              </CardItem>
            </CardBody>
          </CardContainer>
      </div>
    </section>
  );
}