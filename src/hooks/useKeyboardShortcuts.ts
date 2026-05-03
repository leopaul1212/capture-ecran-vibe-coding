import { RefObject, useEffect } from 'react';
import type Konva from 'konva';
import { exportStageAsPng } from '../utils/canvas';
import { useCanvasHistory } from './useCanvasHistory';
import { useClipboard } from './useClipboard';

export const useKeyboardShortcuts = (stageRef: RefObject<Konva.Stage>) => {
  const { undo, redo } = useCanvasHistory();
  const { copyPng } = useClipboard();

  useEffect(() => {
    const onKeyDown = async (event: KeyboardEvent) => {
      const meta = event.metaKey || event.ctrlKey;
      if (!meta) return;

      const key = event.key.toLowerCase();
      if (key === 'z' && event.shiftKey) {
        event.preventDefault();
        redo();
        return;
      }
      if (key === 'z') {
        event.preventDefault();
        undo();
        return;
      }
      if (key === 'c') {
        event.preventDefault();
        const stage = stageRef.current;
        if (stage) await copyPng(exportStageAsPng(stage));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [copyPng, redo, stageRef, undo]);
};
