import { invoke } from '@tauri-apps/api/core';

export const useClipboard = () => {
  const copyPng = async (dataUrl: string) => {
    await invoke('copy_png_to_clipboard', { dataUrl });
  };

  return { copyPng };
};
