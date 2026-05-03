import type Konva from 'konva';

export const exportStageAsPng = (stage: Konva.Stage): string => {
  const scale = stage.scaleX() || 1;
  return stage.toDataURL({ pixelRatio: 1 / scale, mimeType: 'image/png' });
};

export const downloadDataUrl = (dataUrl: string, filename: string) => {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
};
