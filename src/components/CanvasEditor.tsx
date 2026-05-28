import { RefObject, useEffect, useMemo, useRef, useState } from 'react';
import { Arrow, Ellipse, Image as KonvaImage, Layer, Line, Rect, Stage, Text } from 'react-konva';
import type Konva from 'konva';
import { useEditorStore } from '../stores/editorStore';
import type { EditorShape, Point } from '../types/editor';
import { loadImage } from '../utils/image';

type CanvasEditorProps = {
  stageRef: RefObject<Konva.Stage>;
};

const createId = () => crypto.randomUUID();
const textFontSize = 22;

const normalizeRect = (start: Point, end: Point) => ({
  x: Math.min(start.x, end.x),
  y: Math.min(start.y, end.y),
  width: Math.abs(end.x - start.x),
  height: Math.abs(end.y - start.y),
});

export default function CanvasEditor({ stageRef }: CanvasEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  const [background, setBackground] = useState<HTMLImageElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(900);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const [textDraft, setTextDraft] = useState<Point | null>(null);

  const capturedImage = useEditorStore((state) => state.capturedImage);
  const shapes = useEditorStore((state) => state.shapes);
  const tool = useEditorStore((state) => state.tool);
  const color = useEditorStore((state) => state.color);
  const strokeWidth = useEditorStore((state) => state.strokeWidth);
  const addShape = useEditorStore((state) => state.addShape);
  const updateShape = useEditorStore((state) => state.updateShape);

  useEffect(() => {
    if (!capturedImage) return;
    loadImage(capturedImage.dataUrl).then(setBackground);
  }, [capturedImage]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(([entry]) => setContainerWidth(entry.contentRect.width));
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!textDraft) return;
    textInputRef.current?.focus();
  }, [textDraft]);

  const stageSize = useMemo(() => {
    if (!capturedImage) return { width: 900, height: 560, scale: 1 };
    const maxWidth = Math.max(containerWidth - 48, 320);
    const scale = Math.min(1, maxWidth / capturedImage.width);
    return {
      width: capturedImage.width * scale,
      height: capturedImage.height * scale,
      scale,
    };
  }, [capturedImage, containerWidth]);

  const pointer = (stage: Konva.Stage): Point | null => {
    const position = stage.getPointerPosition();
    if (!position) return null;
    return { x: position.x / stageSize.scale, y: position.y / stageSize.scale };
  };

  const beginDraw = (event: Konva.KonvaEventObject<MouseEvent>) => {
    const stage = event.target.getStage();
    if (!stage || !capturedImage) return;
    const position = pointer(stage);
    if (!position) return;

    if (tool === 'text') {
      setTextDraft(position);
      setDraftId(null);
      setStartPoint(null);
      return;
    }

    const id = createId();
    setDraftId(id);
    setStartPoint(position);

    if (tool === 'pen') {
      addShape({ id, kind: 'pen', color, strokeWidth, points: [position.x, position.y] });
      return;
    }

    if (tool === 'arrow') {
      addShape({ id, kind: 'arrow', color, strokeWidth, points: [position.x, position.y, position.x, position.y] });
      return;
    }

    if (tool === 'rectangle') {
      addShape({ id, kind: 'rectangle', color, strokeWidth, x: position.x, y: position.y, width: 0, height: 0 });
      return;
    }

    if (tool === 'circle') {
      addShape({ id, kind: 'circle', color, strokeWidth, x: position.x, y: position.y, radiusX: 0, radiusY: 0 });
      return;
    }

  };

  const moveDraw = (event: Konva.KonvaEventObject<MouseEvent>) => {
    if (!draftId || !startPoint) return;
    const stage = event.target.getStage();
    if (!stage) return;
    const position = pointer(stage);
    if (!position) return;

    const shape = shapes.find((item) => item.id === draftId);
    if (!shape) return;

    if (shape.kind === 'pen') {
      updateShape(draftId, { points: [...shape.points, position.x, position.y] } as Partial<EditorShape>);
      return;
    }

    if (shape.kind === 'arrow') {
      updateShape(draftId, { points: [startPoint.x, startPoint.y, position.x, position.y] } as Partial<EditorShape>);
      return;
    }

    if (shape.kind === 'rectangle') {
      updateShape(draftId, normalizeRect(startPoint, position) as Partial<EditorShape>);
      return;
    }

    if (shape.kind === 'circle') {
      updateShape(draftId, {
        x: (startPoint.x + position.x) / 2,
        y: (startPoint.y + position.y) / 2,
        radiusX: Math.abs(position.x - startPoint.x) / 2,
        radiusY: Math.abs(position.y - startPoint.y) / 2,
      } as Partial<EditorShape>);
    }
  };

  const endDraw = () => {
    setDraftId(null);
    setStartPoint(null);
  };

  const commitText = (value: string) => {
    if (!textDraft) return;
    const text = value.trim();
    if (text) {
      addShape({
        id: createId(),
        kind: 'text',
        color,
        strokeWidth,
        x: textDraft.x,
        y: textDraft.y,
        text,
        fontSize: textFontSize,
      });
    }
    setTextDraft(null);
  };

  return (
    <main className="editor" ref={containerRef}>
      <div className="stage-shell" style={{ width: stageSize.width, height: stageSize.height }}>
        <Stage
          height={stageSize.height}
          onMouseDown={beginDraw}
          onMouseLeave={endDraw}
          onMouseMove={moveDraw}
          onMouseUp={endDraw}
          ref={stageRef}
          scaleX={stageSize.scale}
          scaleY={stageSize.scale}
          width={stageSize.width}
        >
          <Layer>
            {background && capturedImage && (
              <KonvaImage height={capturedImage.height} image={background} width={capturedImage.width} x={0} y={0} />
            )}
            {shapes.map((shape) => {
              if (shape.kind === 'pen') {
                return (
                  <Line
                    key={shape.id}
                    lineCap="round"
                    lineJoin="round"
                    points={shape.points}
                    stroke={shape.color}
                    strokeWidth={shape.strokeWidth}
                    tension={0.3}
                  />
                );
              }

              if (shape.kind === 'arrow') {
                return (
                  <Arrow
                    key={shape.id}
                    fill={shape.color}
                    pointerLength={14 + shape.strokeWidth}
                    pointerWidth={14 + shape.strokeWidth}
                    points={shape.points}
                    stroke={shape.color}
                    strokeWidth={shape.strokeWidth}
                  />
                );
              }

              if (shape.kind === 'rectangle') {
                return (
                  <Rect
                    key={shape.id}
                    height={shape.height}
                    stroke={shape.color}
                    strokeWidth={shape.strokeWidth}
                    width={shape.width}
                    x={shape.x}
                    y={shape.y}
                  />
                );
              }

              if (shape.kind === 'circle') {
                return (
                  <Ellipse
                    key={shape.id}
                    radiusX={shape.radiusX}
                    radiusY={shape.radiusY}
                    stroke={shape.color}
                    strokeWidth={shape.strokeWidth}
                    x={shape.x}
                    y={shape.y}
                  />
                );
              }

              return (
                <Text
                  key={shape.id}
                  fill={shape.color}
                  fontFamily="-apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif"
                  fontSize={shape.fontSize}
                  fontStyle="bold"
                  text={shape.text}
                  x={shape.x}
                  y={shape.y}
                />
              );
            })}
          </Layer>
        </Stage>
        {textDraft && (
          <input
            aria-label="Texte à ajouter"
            className="text-draft-input"
            ref={textInputRef}
            style={{
              color,
              fontSize: textFontSize * stageSize.scale,
              left: textDraft.x * stageSize.scale,
              top: textDraft.y * stageSize.scale,
            }}
            type="text"
            onBlur={(event) => commitText(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                event.currentTarget.blur();
              }

              if (event.key === 'Escape') {
                event.preventDefault();
                setTextDraft(null);
              }
            }}
            onMouseDown={(event) => event.stopPropagation()}
          />
        )}
      </div>
    </main>
  );
}
