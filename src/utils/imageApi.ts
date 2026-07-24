const API_BASE = '/api/agnes/v1/images/generations';
const MODEL = 'agnes-image-2.1-flash';

function getSizeAndRatio(imageSize: string): { size: string; ratio: string } {
  switch (imageSize) {
    case 'portrait_4_3':
      return { size: '2K', ratio: '3:4' };
    case 'portrait_16_9':
      return { size: '2K', ratio: '9:16' };
    case 'landscape_4_3':
      return { size: '2K', ratio: '4:3' };
    case 'square_hd':
    default:
      return { size: '2K', ratio: '1:1' };
  }
}

export async function generateImage(
  prompt: string,
  imageSize: string,
  referenceImageBase64?: string,
  retries = 3
): Promise<string> {
  const { size, ratio } = getSizeAndRatio(imageSize);

  const body: Record<string, unknown> = {
    model: MODEL,
    prompt,
    size,
    ratio,
    extra_body: {
      response_format: 'b64_json',
    },
  };

  if (referenceImageBase64) {
    (body.extra_body as Record<string, unknown>).image = [referenceImageBase64];
  }

  console.log('[Agnes API 请求]', prompt.substring(0, 100) + '...', size, ratio);

  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  // 429 限流时重试
  if (response.status === 429 && retries > 0) {
    const waitMs = (4 - retries) * 3000;
    console.warn(`[429限流] ${waitMs / 1000}s 后重试 (剩余 ${retries - 1} 次)`);
    await new Promise((r) => setTimeout(r, waitMs));
    return generateImage(prompt, imageSize, referenceImageBase64, retries - 1);
  }

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`API error: ${response.status} ${text}`);
  }

  const json = await response.json();
  const b64 = json.data?.[0]?.b64_json;
  const resultUrl = json.data?.[0]?.url;

  // 优先 base64
  if (b64) {
    console.log('[Agnes API 成功] base64, 长度:', b64.length);
    return `data:image/png;base64,${b64}`;
  }

  // 降级 url
  if (resultUrl?.startsWith('http')) {
    console.log('[Agnes API 成功] URL:', resultUrl.substring(0, 80) + '...');
    const imgRes = await fetch(resultUrl);
    if (!imgRes.ok) throw new Error(`下载生成图失败: ${imgRes.status}`);
    const blob = await imgRes.blob();
    console.log('[下载成功]', `blob type: ${blob.type}, size: ${blob.size}`);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('读取图片失败'));
      reader.readAsDataURL(blob);
    });
  }

  throw new Error('API 返回数据为空');
}

/** 将图片文件缩小并转为 base64（限制尺寸避免请求体过大） */
export function fileToResizedBase64(file: File, maxSize = 512): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', 0.6));
      URL.revokeObjectURL(img.src);
    };
    img.onerror = () => reject(new Error('图片加载失败'));
    img.src = URL.createObjectURL(file);
  });
}

export function buildPrompt(
  productDesc: string,
  anglePrompt: string,
  lightingPrompt: string,
  backgroundPrompt: string
): string {
  return `${productDesc}, ${anglePrompt}, ${lightingPrompt}, ${backgroundPrompt}, professional product photography, high quality, detailed texture, commercial photography, e-commerce ready`;
}

export async function downloadImage(url: string, filename: string) {
  const response = await fetch(url);
  const blob = await response.blob();
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

export async function downloadAll(images: { url: string; comboLabel: string }[]) {
  for (let i = 0; i < images.length; i++) {
    await downloadImage(images[i].url, `poster_${i + 1}_${images[i].comboLabel}.png`);
    await new Promise((r) => setTimeout(r, 200));
  }
}