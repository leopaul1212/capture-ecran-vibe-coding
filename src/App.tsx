import { useRef } from 'react';
import type Konva from 'konva';
import CanvasEditor from './components/CanvasEditor';
import CaptureOverlay from './components/CaptureOverlay';
import ExportControls from './components/ExportControls';
import Toolbar from './components/Toolbar';
import { useCapture } from './hooks/useCapture';
import { useClipboard } from './hooks/useClipboard';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useEditorStore } from './stores/editorStore';
import { downloadDataUrl, exportStageAsPng } from './utils/canvas';

export default function App() {
  const stageRef = useRef<Konva.Stage>(null);
  const capturedImage = useEditorStore((state) => state.capturedImage);
  const { isCapturing, startCapture } = useCapture();
  const { copyPng } = useClipboard();

  useKeyboardShortcuts(stageRef);

  const renderToPng = () => {
    const stage = stageRef.current;
    if (!stage) return null;
    return exportStageAsPng(stage);
  };

  const copyImage = async () => {
    const png = renderToPng();
    if (png) await copyPng(png);
  };

  const exportImage = () => {
    const png = renderToPng();
    if (png) downloadDataUrl(png, `quickdraw-ai-${Date.now()}.png`);
  };

  return (
    <div className="app-shell">
      <Toolbar isCapturing={isCapturing} onCapture={startCapture} onCopy={copyImage} onExport={exportImage} />
      {capturedImage ? (
        <>
          <CanvasEditor stageRef={stageRef} />
          <ExportControls onCopy={copyImage} onExport={exportImage} />
        </>
      ) : (
        <CaptureOverlay isCapturing={isCapturing} onCapture={startCapture} />
      )}
    </div>
  );
}
