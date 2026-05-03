import { useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { useEditorStore } from '../stores/editorStore';
import type { CapturedImage } from '../types/editor';

export const useCapture = () => {
  const [isCapturing, setIsCapturing] = useState(false);
  const setCapturedImage = useEditorStore((state) => state.setCapturedImage);

  const startCapture = async () => {
    setIsCapturing(true);
    try {
      await invoke<CapturedImage>('capture_region');
    } finally {
      setIsCapturing(false);
    }
  };

  useEffect(() => {
    const unlisten = listen<CapturedImage>('capture-ready', (event) => {
      setCapturedImage(event.payload);
      setIsCapturing(false);
    });

    return () => {
      unlisten.then((dispose) => dispose());
    };
  }, [setCapturedImage]);

  return { isCapturing, startCapture };
};
