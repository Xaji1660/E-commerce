import FolderSelector from '@/components/FolderSelector';
import RuleConfig from '@/components/RuleConfig';
import ImageGrid from '@/components/ImageGrid';
import ActionBar from '@/components/ActionBar';
import DotField from '@/components/ui/dot-field';

export default function Home() {
  return (
    <div className="flex-1 flex flex-col relative">
      {/* 点阵动态背景 — 全屏固定 */}
      <div className="fixed inset-0" style={{ zIndex: 0 }}>
        <DotField
          dotRadius={3}
          dotSpacing={18}
          bulgeStrength={70}
          glowRadius={180}
          gradientFrom="rgba(249, 115, 22, 0.5)"
          gradientTo="rgba(251, 191, 36, 0.35)"
          glowColor="rgba(249, 115, 22, 0.2)"
        />
      </div>
      {/* 内容层 */}
      <div className="relative z-10 flex flex-col flex-1">
        <FolderSelector />
        <RuleConfig />
        <ImageGrid />
        <ActionBar />
      </div>
    </div>
  );
}