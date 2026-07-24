import { create } from 'zustand';

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  comboLabel: string;
  loading: boolean;
  error?: string;
}

export interface PosterConfig {
  productDescription: string;
  referenceImage: File | null;
  referencePreview: string;
  selectedAngles: string[];
  selectedLightings: string[];
  selectedBackgrounds: string[];
  imageSize: string;
}

export const CAMERA_ANGLES = [
  { value: 'front-eye-level', label: '正面平视', prompt: 'front view, eye level' },
  { value: 'angle-45', label: '45度俯角', prompt: '45-degree angle, slightly above' },
  { value: 'side-profile', label: '侧面视角', prompt: 'side view, profile shot' },
  { value: 'top-down', label: '顶部俯拍', prompt: 'top-down view, flat lay' },
  { value: 'close-up', label: '特写细节', prompt: 'close-up, macro detail shot' },
  { value: 'low-angle', label: '略微仰视', prompt: 'slight low angle, heroic perspective' },
  { value: 'back-view', label: '背面展示', prompt: 'back view, rear shot' },
];

export const LIGHTING_STYLES = [
  { value: 'soft-natural', label: '柔光自然光', prompt: 'soft natural daylight, diffused' },
  { value: 'studio', label: '影棚专业光', prompt: 'professional studio lighting, three-point' },
  { value: 'golden-hour', label: '暖色黄金光', prompt: 'warm golden hour light, sunset glow' },
  { value: 'cool-commercial', label: '冷色商业光', prompt: 'cool commercial lighting, crisp white' },
  { value: 'dramatic-side', label: '戏剧侧光', prompt: 'dramatic side lighting, chiaroscuro' },
  { value: 'backlight-rim', label: '逆光轮廓', prompt: 'backlight, rim light, silhouette edge' },
  { value: 'softbox', label: '柔光箱均匀', prompt: 'softbox diffused even lighting, no shadows' },
  { value: 'hard-contrast', label: '硬光高对比', prompt: 'hard light, high contrast, sharp shadows' },
];

export const BACKGROUNDS = [
  { value: 'white', label: '纯白底', prompt: 'pure white background, isolated product' },
  { value: 'lifestyle', label: '场景化', prompt: 'lifestyle scene, contextual environment' },
  { value: 'minimal-grey', label: '简约灰底', prompt: 'minimalist grey background, clean' },
  { value: 'luxury-dark', label: '奢华暗色', prompt: 'luxury dark background, premium feel' },
];

const IMAGE_SIZES = [
  { value: 'square_hd', label: '1:1 高清 (淘宝主图)' },
  { value: 'portrait_4_3', label: '3:4 竖版 (详情页)' },
  { value: 'portrait_16_9', label: '9:16 竖版 (手机海报)' },
  { value: 'landscape_4_3', label: '4:3 横版 (Banner)' },
];

interface PosterStore {
  config: PosterConfig;
  images: GeneratedImage[];
  isGenerating: boolean;
  progress: { current: number; total: number };
  setConfig: (partial: Partial<PosterConfig>) => void;
  setReferenceImage: (file: File | null) => void;
  toggleAngle: (value: string) => void;
  toggleLighting: (value: string) => void;
  toggleBackground: (value: string) => void;
  setImages: (images: GeneratedImage[]) => void;
  updateImage: (id: string, partial: Partial<GeneratedImage>) => void;
  setIsGenerating: (v: boolean) => void;
  setProgress: (p: { current: number; total: number } | ((prev: { current: number; total: number }) => { current: number; total: number })) => void;
  getCombinations: () => { angle: typeof CAMERA_ANGLES[0]; lighting: typeof LIGHTING_STYLES[0]; background: typeof BACKGROUNDS[0] }[];
  reset: () => void;
}

const defaultConfig: PosterConfig = {
  productDescription: '',
  referenceImage: null,
  referencePreview: '',
  selectedAngles: CAMERA_ANGLES.map((a) => a.value),
  selectedLightings: ['soft-natural', 'studio', 'golden-hour', 'softbox'],
  selectedBackgrounds: ['white', 'lifestyle'],
  imageSize: 'square_hd',
};

export { IMAGE_SIZES };

export const usePosterStore = create<PosterStore>((set, get) => ({
  config: { ...defaultConfig },
  images: [],
  isGenerating: false,
  progress: { current: 0, total: 0 },

  setConfig: (partial) =>
    set((s) => ({ config: { ...s.config, ...partial } })),

  setReferenceImage: (file) => {
    if (get().config.referencePreview) {
      URL.revokeObjectURL(get().config.referencePreview);
    }
    const preview = file ? URL.createObjectURL(file) : '';
    set((s) => ({
      config: { ...s.config, referenceImage: file, referencePreview: preview },
    }));
  },

  toggleAngle: (value) =>
    set((s) => ({
      config: {
        ...s.config,
        selectedAngles: s.config.selectedAngles.includes(value)
          ? s.config.selectedAngles.filter((v) => v !== value)
          : [...s.config.selectedAngles, value],
      },
    })),

  toggleLighting: (value) =>
    set((s) => ({
      config: {
        ...s.config,
        selectedLightings: s.config.selectedLightings.includes(value)
          ? s.config.selectedLightings.filter((v) => v !== value)
          : [...s.config.selectedLightings, value],
      },
    })),

  toggleBackground: (value) =>
    set((s) => ({
      config: {
        ...s.config,
        selectedBackgrounds: s.config.selectedBackgrounds.includes(value)
          ? s.config.selectedBackgrounds.filter((v) => v !== value)
          : [...s.config.selectedBackgrounds, value],
      },
    })),

  setImages: (images) => set({ images }),

  updateImage: (id, partial) =>
    set((s) => ({
      images: s.images.map((img) => (img.id === id ? { ...img, ...partial } : img)),
    })),

  setIsGenerating: (v) => set({ isGenerating: v }),

  setProgress: (p) =>
    set((s) => ({
      progress: typeof p === 'function' ? p(s.progress) : p,
    })),

  getCombinations: () => {
    const { config } = get();
    const angles = CAMERA_ANGLES.filter((a) => config.selectedAngles.includes(a.value));
    const lightings = LIGHTING_STYLES.filter((l) => config.selectedLightings.includes(l.value));
    const backgrounds = BACKGROUNDS.filter((b) => config.selectedBackgrounds.includes(b.value));
    const combos: { angle: typeof CAMERA_ANGLES[0]; lighting: typeof LIGHTING_STYLES[0]; background: typeof BACKGROUNDS[0] }[] = [];
    for (const angle of angles) {
      for (const lighting of lightings) {
        for (const background of backgrounds) {
          combos.push({ angle, lighting, background });
        }
      }
    }
    return combos; // 不随机打乱，保持有序
  },

  reset: () => {
    if (get().config.referencePreview) {
      URL.revokeObjectURL(get().config.referencePreview);
    }
    set({
      config: { ...defaultConfig },
      images: [],
      isGenerating: false,
      progress: { current: 0, total: 0 },
    });
  },
}));