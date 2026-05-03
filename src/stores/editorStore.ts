import { create } from 'zustand';
import type { CapturedImage, EditorShape, Tool } from '../types/editor';

type EditorSnapshot = {
  shapes: EditorShape[];
};

type EditorState = {
  tool: Tool;
  color: string;
  strokeWidth: number;
  capturedImage: CapturedImage | null;
  shapes: EditorShape[];
  past: EditorSnapshot[];
  future: EditorSnapshot[];
  setTool: (tool: Tool) => void;
  setColor: (color: string) => void;
  setStrokeWidth: (strokeWidth: number) => void;
  setCapturedImage: (capturedImage: CapturedImage) => void;
  addShape: (shape: EditorShape) => void;
  updateShape: (id: string, patch: Partial<EditorShape>) => void;
  clear: () => void;
  undo: () => void;
  redo: () => void;
};

const snapshot = (shapes: EditorShape[]): EditorSnapshot => ({ shapes });

export const useEditorStore = create<EditorState>((set, get) => ({
  tool: 'pen',
  color: '#ff3b30',
  strokeWidth: 4,
  capturedImage: null,
  shapes: [],
  past: [],
  future: [],
  setTool: (tool) => set({ tool }),
  setColor: (color) => set({ color }),
  setStrokeWidth: (strokeWidth) => set({ strokeWidth }),
  setCapturedImage: (capturedImage) =>
    set({
      capturedImage,
      shapes: [],
      past: [],
      future: [],
    }),
  addShape: (shape) => {
    const { shapes, past } = get();
    set({
      shapes: [...shapes, shape],
      past: [...past, snapshot(shapes)],
      future: [],
    });
  },
  updateShape: (id, patch) => {
    const { shapes } = get();
    set({
      shapes: shapes.map((shape) => (shape.id === id ? ({ ...shape, ...patch } as EditorShape) : shape)),
    });
  },
  clear: () => {
    const { shapes, past } = get();
    if (shapes.length === 0) return;
    set({
      shapes: [],
      past: [...past, snapshot(shapes)],
      future: [],
    });
  },
  undo: () => {
    const { shapes, past, future } = get();
    const previous = past[past.length - 1];
    if (!previous) return;
    set({
      shapes: previous.shapes,
      past: past.slice(0, -1),
      future: [snapshot(shapes), ...future],
    });
  },
  redo: () => {
    const { shapes, past, future } = get();
    const next = future[0];
    if (!next) return;
    set({
      shapes: next.shapes,
      past: [...past, snapshot(shapes)],
      future: future.slice(1),
    });
  },
}));
