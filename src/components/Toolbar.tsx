import { useEditorStore } from '../stores/editorStore';
import type { Tool } from '../types/editor';
import { useCanvasHistory } from '../hooks/useCanvasHistory';
import ToolButton from './ToolButton';

const tools: Array<{ id: Tool; label: string }> = [
  { id: 'pen', label: 'Pen' },
  { id: 'arrow', label: 'Arrow' },
  { id: 'rectangle', label: 'Rect' },
  { id: 'circle', label: 'Circle' },
  { id: 'text', label: 'Text' },
];

type ToolbarProps = {
  onCapture: () => void;
  onCopy: () => void;
  onExport: () => void;
  isCapturing: boolean;
};

export default function Toolbar({ onCapture, onCopy, onExport, isCapturing }: ToolbarProps) {
  const tool = useEditorStore((state) => state.tool);
  const color = useEditorStore((state) => state.color);
  const strokeWidth = useEditorStore((state) => state.strokeWidth);
  const setTool = useEditorStore((state) => state.setTool);
  const setColor = useEditorStore((state) => state.setColor);
  const setStrokeWidth = useEditorStore((state) => state.setStrokeWidth);
  const clear = useEditorStore((state) => state.clear);
  const { undo, redo, canUndo, canRedo } = useCanvasHistory();

  return (
    <aside className="toolbar">
      <div className="toolbar-title">QuickDraw AI</div>
      <button className="primary-button" disabled={isCapturing} onClick={onCapture} type="button">
        {isCapturing ? 'Capturing...' : 'Capture'}
      </button>

      <div className="tool-group">
        {tools.map((item) => (
          <ToolButton key={item.id} active={tool === item.id} label={item.label} onClick={() => setTool(item.id)} />
        ))}
      </div>

      <label className="field">
        <span>Color</span>
        <input type="color" value={color} onChange={(event) => setColor(event.target.value)} />
      </label>

      <label className="field">
        <span>Size {strokeWidth}px</span>
        <input
          max="24"
          min="1"
          type="range"
          value={strokeWidth}
          onChange={(event) => setStrokeWidth(Number(event.target.value))}
        />
      </label>

      <div className="toolbar-row">
        <button disabled={!canUndo} onClick={undo} type="button">
          Undo
        </button>
        <button disabled={!canRedo} onClick={redo} type="button">
          Redo
        </button>
      </div>

      <div className="toolbar-row">
        <button onClick={clear} type="button">
          Clear
        </button>
        <button onClick={onExport} type="button">
          Export PNG
        </button>
      </div>

      <button className="copy-button" onClick={onCopy} type="button">
        Copy
        <span>⌘C</span>
      </button>
    </aside>
  );
}
