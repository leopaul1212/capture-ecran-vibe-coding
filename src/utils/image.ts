import type { CapturedImage } from '../types/editor';

export const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Impossible de charger l’image.'));
    image.src = src;
  });

export const getImageSize = async (dataUrl: string): Promise<CapturedImage> => {
  const image = await loadImage(dataUrl);
  return {
    dataUrl,
    width: image.naturalWidth,
    height: image.naturalHeight,
  };
};
